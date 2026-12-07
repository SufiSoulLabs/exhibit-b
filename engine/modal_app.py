"""Exhibit B studio on Modal: the voice (Qwen3-TTS, speaker Ryan) and the props (Z-Image-Turbo).

Deployed by .github/workflows/deploy-modal.yml (Claude's cloud sessions cannot speak Modal's gRPC).
The agent reaches it over plain HTTPS:

    POST https://<workspace>--exhibit-b-api.modal.run/tts    {"lines": [...], "instruct": "...", "speaker": "Ryan"}
    POST https://<workspace>--exhibit-b-api.modal.run/props  {"prompt": "...", "seed": 7}

Both need "Authorization: Bearer <EXHIBIT_KEY>" (Modal secret "exhibit-b-api").
GPU: T4 for the voice (fp16; the T4 has no bf16 and no FlashAttention 2), L4 for the props
(6B transformer + Qwen3-4B text encoder do not fit a 16 GB T4).
"""
import io
import os

import modal

app = modal.App("exhibit-b")
cache = modal.Volume.from_name("exhibit-b-models", create_if_missing=True)
ENV = {"HF_HOME": "/cache/hf", "U2NET_HOME": "/cache/u2net"}

TTS_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
DESIGN_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"   # a new voice from a written description
CLONE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"            # the series voice: cloned from one frozen reference clip
PROPS_MODEL = "Tongyi-MAI/Z-Image-Turbo"

tts_image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("sox", "libsox-fmt-all", "ffmpeg")
    .pip_install("torch==2.6.0", "torchaudio==2.6.0", "qwen-tts==0.1.1", "soundfile", "numpy", "hf_transfer")
    .env({**ENV, "HF_HUB_ENABLE_HF_TRANSFER": "1"})   # qwen-tts pins transformers 4.57 -> huggingface-hub < 1
)
props_image = (
    modal.Image.debian_slim(python_version="3.11")
    .pip_install("torch==2.6.0", "diffusers==0.43.0", "transformers>=5", "accelerate", "safetensors",
                 "pillow", "rembg[cpu]")   # diffusers 0.43 needs huggingface-hub >= 1.32, so transformers 5
    .env(ENV)
)
# Chatterbox (Resemble AI, MIT): zero-shot clone with an exaggeration dial (how much it acts) and a pace dial (cfg)
cbx_image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg")
    .pip_install("chatterbox-tts", "soundfile", "numpy")
    .env(ENV)
)
api_image = modal.Image.debian_slim(python_version="3.11").pip_install("fastapi[standard]")


@app.cls(gpu="T4", image=tts_image, volumes={"/cache": cache}, timeout=900, scaledown_window=60)
class Voice:
    @modal.enter()
    def load(self):
        import numpy as np
        import torch
        from qwen_tts import Qwen3TTSModel

        def make(dtype):
            return Qwen3TTSModel.from_pretrained(TTS_MODEL, device_map="cuda:0", dtype=dtype, attn_implementation="sdpa")

        self.model = make(torch.float16)
        # fp16 can overflow on some models; if a test line comes back non-finite, fall back to fp32 (fits in 16 GB)
        wavs, _ = self.model.generate_custom_voice(text="Test.", speaker="Ryan", language="English")
        if not np.isfinite(np.asarray(wavs[0])).all():
            self.model = make(torch.float32)
        cache.commit()

    @modal.method()
    def speak(self, lines: list[str], speaker: str = "Ryan", instruct: str = "", language: str = "English",
              seed: int = 7) -> list[bytes]:
        import numpy as np
        import soundfile as sf
        import torch

        torch.manual_seed(seed)
        n = len(lines)
        wavs, sr = self.model.generate_custom_voice(text=lines, speaker=[speaker] * n, language=[language] * n,
                                                    instruct=[instruct] * n)
        out = []
        for w in wavs:
            b = io.BytesIO()
            sf.write(b, np.asarray(w, dtype="float32"), sr, format="WAV")
            out.append(b.getvalue())
        return out


def _wavs(wavs, sr):
    import numpy as np
    import soundfile as sf
    out = []
    for w in wavs:
        b = io.BytesIO()
        sf.write(b, np.asarray(w, dtype="float32"), sr, format="WAV")
        out.append(b.getvalue())
    return out


# the series' own narrator: design a voice once from a description, freeze a reference clip, clone it every episode
@app.cls(gpu="T4", image=tts_image, volumes={"/cache": cache}, timeout=900, scaledown_window=60)
class VoiceLab:
    @modal.enter()
    def load(self):
        import torch
        from qwen_tts import Qwen3TTSModel
        self.models = {}
        self._make = lambda name: Qwen3TTSModel.from_pretrained(name, device_map="cuda:0", dtype=torch.float16,
                                                                 attn_implementation="sdpa")

    def model(self, name):
        if name not in self.models:
            self.models[name] = self._make(name)
            cache.commit()
        return self.models[name]

    @modal.method()
    def design(self, lines: list[str], instruct: str, language: str = "English", seed: int = 7) -> list[bytes]:
        import torch
        torch.manual_seed(seed)
        n = len(lines)
        wavs, sr = self.model(DESIGN_MODEL).generate_voice_design(text=lines, instruct=[instruct] * n, language=[language] * n)
        return _wavs(wavs, sr)

    @modal.method()
    def clone(self, lines: list[str], ref_b64: str, ref_text: str, language: str = "English", seed: int = 7) -> list[bytes]:
        import torch
        torch.manual_seed(seed)
        m = self.model(CLONE_MODEL)
        import base64
        import soundfile as sf
        audio, sr = sf.read(io.BytesIO(base64.b64decode(ref_b64)), dtype="float32", always_2d=False)
        if audio.ndim > 1:
            audio = audio.mean(axis=-1)
        prompt = m.create_voice_clone_prompt(ref_audio=(audio, int(sr)), ref_text=ref_text)   # decoded here, not sniffed
        out = []
        for i, line in enumerate(lines):    # one line per call: batched clones drift up in pitch (padding), single ones hold the voice
            torch.manual_seed(seed + i)
            wavs, sr = m.generate_voice_clone(text=[line], language=[language], voice_clone_prompt=prompt)
            out += _wavs(wavs, sr)
        return out


@app.cls(gpu="T4", image=cbx_image, volumes={"/cache": cache}, timeout=900, scaledown_window=60)
class Chatter:
    @modal.enter()
    def load(self):
        from chatterbox.tts import ChatterboxTTS
        self.m = ChatterboxTTS.from_pretrained(device="cuda")
        cache.commit()

    @modal.method()
    def speak(self, lines: list[str], ref_b64: str, exaggeration: float = .6, cfg: float = .4, temperature: float = .8,
              seed: int = 7) -> list[bytes]:
        import base64, tempfile
        import torch
        ref = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
        ref.write(base64.b64decode(ref_b64)); ref.close()
        out = []
        for i, line in enumerate(lines):
            torch.manual_seed(seed + i)
            wav = self.m.generate(line, audio_prompt_path=ref.name, exaggeration=exaggeration, cfg_weight=cfg,
                                  temperature=temperature)
            out += _wavs([wav.squeeze(0).cpu().numpy()], self.m.sr)
        return out


@app.cls(gpu="L4", image=props_image, volumes={"/cache": cache}, timeout=1500, memory=32768, scaledown_window=60)
class Props:
    @modal.enter()
    def load(self):
        import torch
        from diffusers import ZImagePipeline
        from rembg import new_session

        self.pipe = ZImagePipeline.from_pretrained(PROPS_MODEL, torch_dtype=torch.bfloat16)
        self.pipe.enable_model_cpu_offload()
        self.cutter = new_session("birefnet-general")
        cache.commit()

    @modal.method()
    def paint(self, prompt: str, seed: int = 0, size: int = 1024, cutout: bool = True) -> dict:
        import torch
        from rembg import remove

        img = self.pipe(prompt, height=size, width=size, num_inference_steps=8, guidance_scale=0.0,
                        generator=torch.Generator("cuda").manual_seed(seed)).images[0]
        raw = io.BytesIO()
        img.save(raw, "PNG")
        cut = None
        if cutout:
            b = io.BytesIO()
            remove(img, session=self.cutter).save(b, "PNG")
            cut = b.getvalue()
        return {"raw": raw.getvalue(), "cutout": cut}


@app.function(image=api_image, secrets=[modal.Secret.from_name("exhibit-b-api")], timeout=1800)
@modal.asgi_app()
def api():
    import base64
    import hmac

    from fastapi import FastAPI, Header, HTTPException

    web = FastAPI()

    def check(auth):
        want = f"Bearer {os.environ['EXHIBIT_KEY']}"
        if not auth or not hmac.compare_digest(auth, want):
            raise HTTPException(status_code=401)

    @web.post("/tts")
    def tts(body: dict, authorization: str = Header(None)):
        check(authorization)
        wavs = Voice().speak.remote(body["lines"], body.get("speaker", "Ryan"), body.get("instruct", ""),
                                    body.get("language", "English"), body.get("seed", 7))
        return {"wavs": [base64.b64encode(w).decode() for w in wavs]}

    @web.post("/voice_design")
    def voice_design(body: dict, authorization: str = Header(None)):
        check(authorization)
        wavs = VoiceLab().design.remote(body["lines"], body["instruct"], body.get("language", "English"), body.get("seed", 7))
        return {"wavs": [base64.b64encode(w).decode() for w in wavs]}

    @web.post("/voice_clone")
    def voice_clone(body: dict, authorization: str = Header(None)):
        check(authorization)
        wavs = VoiceLab().clone.remote(body["lines"], body["ref_b64"], body["ref_text"], body.get("language", "English"),
                                       body.get("seed", 7))
        return {"wavs": [base64.b64encode(w).decode() for w in wavs]}

    @web.post("/chatter")
    def chatter(body: dict, authorization: str = Header(None)):
        check(authorization)
        wavs = Chatter().speak.remote(body["lines"], body["ref_b64"], body.get("exaggeration", .6), body.get("cfg", .4),
                                      body.get("temperature", .8), body.get("seed", 7))
        return {"wavs": [base64.b64encode(w).decode() for w in wavs]}

    @web.post("/props")
    def props(body: dict, authorization: str = Header(None)):
        check(authorization)
        out = Props().paint.remote(body["prompt"], body.get("seed", 0), body.get("size", 1024), body.get("cutout", True))
        return {k: (base64.b64encode(v).decode() if v else None) for k, v in out.items()}

    return web
