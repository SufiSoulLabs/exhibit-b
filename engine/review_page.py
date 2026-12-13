#!/usr/bin/env python3
"""Owner review page: the reel plus a timer, so every note is pinned to a moment.

    python3 engine/review_page.py episodes/epNNN      -> build/review/index.html + build/review/reel.mp4

The page plays a phone-size copy of build/reel.mp4 (720 px wide, ~10 MB, under the 32 MiB artifact limit).
The owner taps "Note at this moment": the video pauses and a line "[12.4 s] " opens for typing. Notes stay in
the browser (localStorage) and "Copy all notes" puts them on the clipboard to paste back into the chat.
In a Claude session, publish build/review/ as a private artifact (publish_files: index.html and reel.mp4) and give
the owner the link with the delivery. Elsewhere, open build/review/index.html in a browser.
(Adapted from mrpaidsocial-video-editor-agent's review canvas, 13.12.26.)
"""
import html, json, pathlib, subprocess, sys

ep = pathlib.Path(sys.argv[1]).resolve()
build = ep / 'build'
reel = build / 'reel.mp4'
if not reel.exists():
    sys.exit(f'ERROR: no {reel}: render the reel first')
out = build / 'review'
out.mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(reel), '-vf', 'scale=720:-2', '-c:v', 'libx264',
                '-preset', 'medium', '-crf', '24', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
                str(out / 'reel.mp4')], check=True)
meta = json.loads((ep / 'episode.json').read_text())
title = html.escape(f"Case {meta.get('case', ep.name)}: {meta.get('title', meta.get('topic', ''))}")
key = json.dumps('exhibitb-notes-' + ep.name)

(out / 'index.html').write_text(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>
 body{{margin:0;background:#141210;color:#ece4d4;font:16px/1.4 Georgia,serif}}
 main{{max-width:480px;margin:0 auto;padding:12px}}
 h1{{font-size:17px;font-weight:normal;letter-spacing:.04em;margin:4px 0 10px}}
 video{{width:100%;display:block;background:#000;border-radius:4px}}
 .t{{font:600 26px/1 ui-monospace,Menlo,monospace;text-align:center;margin:10px 0}}
 .row{{display:flex;gap:6px}} .row button{{flex:1}}
 button{{background:#2a2622;color:#ece4d4;border:1px solid #4a433c;border-radius:4px;padding:12px 4px;font:15px Georgia,serif}}
 .note{{width:100%;margin-top:8px;background:#8a2b22;border-color:#8a2b22;font-size:17px}}
 textarea{{width:100%;box-sizing:border-box;min-height:180px;margin-top:10px;background:#1e1b18;color:#ece4d4;
   border:1px solid #4a433c;border-radius:4px;padding:8px;font:15px/1.5 ui-monospace,Menlo,monospace}}
</style></head><body><main>
<h1>{title}</h1>
<video id="v" src="reel.mp4" playsinline controls preload="auto"></video>
<div class="t" id="t">0.0 s</div>
<div class="row"><button data-d="-1">&minus;1 s</button><button data-d="-0.0334">&minus;1 frame</button>
<button id="p">Play</button><button data-d="0.0334">+1 frame</button><button data-d="1">+1 s</button></div>
<button class="note" id="n">Note at this moment</button>
<textarea id="notes" placeholder="Your notes, each pinned to a time"></textarea>
<button class="note" id="c" style="background:#2a2622;border-color:#4a433c">Copy all notes</button>
</main><script>
const v=document.getElementById('v'),t=document.getElementById('t'),N=document.getElementById('notes'),K={key};
N.value=localStorage.getItem(K)||'';N.oninput=()=>localStorage.setItem(K,N.value);
const tick=()=>{{t.textContent=v.currentTime.toFixed(1)+' s';requestAnimationFrame(tick)}};tick();
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{{v.pause();v.currentTime=Math.max(0,v.currentTime+Number(b.dataset.d))}});
const P=document.getElementById('p');P.onclick=()=>v.paused?v.play():v.pause();
v.onplay=()=>P.textContent='Pause';v.onpause=()=>P.textContent='Play';
document.getElementById('n').onclick=()=>{{v.pause();const s=(N.value&&!N.value.endsWith('\\n')?'\\n':'')+'['+v.currentTime.toFixed(1)+' s] ';
 N.value+=s;localStorage.setItem(K,N.value);N.focus();N.setSelectionRange(N.value.length,N.value.length)}};
document.getElementById('c').onclick=async e=>{{try{{await navigator.clipboard.writeText(N.value);e.target.textContent='Copied'}}
 catch(_){{N.select();e.target.textContent='Selected: copy it'}}}};
</script></body></html>
''')
size = (out / 'reel.mp4').stat().st_size / 2**20
print(f'{out}/index.html + reel.mp4 ({size:.1f} MB)')
