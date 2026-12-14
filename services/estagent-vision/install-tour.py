"""Create a minimal overlay for the deployed Seoul tour, leaving the release untouched."""

import hashlib
import sys
from pathlib import Path


def render(source, dest):
    js = (source / "seoul.js").read_bytes()
    if hashlib.sha256(js).hexdigest() != "7aa49e739708d624115ef166cf9694133b5eb5f057db2b1e3cdfb3e77ed4daed":
        raise RuntimeError("Review the Seoul viewer integration against the new release first")
    html = (source / "seoul.html").read_text()
    style = (source / "seoul.css").read_text()
    dest.mkdir(parents=True, exist_ok=True)
    html = html.replace('<button data-view="plan"', '<button data-view="vision" aria-pressed="false">Vision</button><button data-view="plan"')
    script = js.decode().replace("  if(mode==='model') {", """
  if (mode === 'vision') {
    const frame = document.createElement('iframe');
    frame.title = 'Seoul depth and semantic segmentation';
    frame.src = '/vision/?camera=' + index;
    frame.className = 'perception';
    stage.append(frame);
    const update = event => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow ||
          event.data?.type !== 'estagent:camera' || !Number.isInteger(event.data.id)) return;
      if (manifest.captures[event.data.id]) {
        index = event.data.id;
        select.value = String(index);
      }
    };
    window.addEventListener('message', update);
    dispose = () => window.removeEventListener('message', update);
  } else if(mode==='model') {""")
    style += """
#stage[data-view=vision] { background:#fff; }
#stage .perception { position:absolute; inset:100px 2vw 105px; border:0; width:96vw; height:calc(100% - 205px); }
body:has(#stage[data-view=vision]) :is(.exports,.source) { display:none; }
@media (max-width:650px) {
  .view-switch { max-width:calc(100vw - 12px); gap:0; }
  .view-switch button { padding:12px clamp(5px,1.9vw,12px); font-size:clamp(10px,2.9vw,13px); }
  #stage .perception { top:80px; height:calc(100% - 165px); }
}
"""
    for suffix, content in (("html", html), ("js", script), ("css", style)):
        (dest / f"seoul.{suffix}").write_text(content)


if __name__ == "__main__":
    render(Path(sys.argv[1]), Path(sys.argv[2]))
