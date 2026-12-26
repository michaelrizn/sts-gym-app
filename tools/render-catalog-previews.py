"""Render actual exercise page WebGL views; requires Python Playwright, Pillow,
Three.js 0.180.0 (npm), pinned Écorché GLB and bench GLB via command arguments.
The browser routes only these pinned immutable public assets from local files.
"""
import base64, io, json, os, sys, re, threading, functools, time
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
MODEL=Path(sys.argv[1]);BENCH=Path(sys.argv[2]);THREE=Path(sys.argv[3])
ids=sys.argv[4:] or [d.name for d in (ROOT/'exercises').iterdir() if d.is_dir()]
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def translate_path(self,path):
  path=path.split('?')[0]
  if path.startswith('/__three/'):return str(THREE/path.removeprefix('/__three/'))
  if path=='/__model.glb':return str(MODEL)
  if path=='/__bench.glb':return str(BENCH)
  return super().translate_path(path)
 def do_GET(self):
  p=Path(self.translate_path(self.path))
  if p.is_dir():p=p/'index.html'
  if p.is_file() and p.suffix in ('.html','.js') and ROOT in p.parents:
   data=p.read_text().replace('https://cdn.jsdelivr.net/npm/three@0.180.0/','/__three/').replace('https://cdn.jsdelivr.net/gh/Charleeh/ecorche@320805e06aee51e2e6f6b22533eb2a59d43f2d4d/model/ecorche.meshopt.glb','/__model.glb').replace('https://tevy.dev/models/weight-bench/v1/lod1.glb','/__bench.glb').encode()
   self.send_response(200);self.send_header('Content-type','text/html' if p.suffix=='.html' else 'application/javascript');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data);return
  return super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
def decode(s):return Image.open(io.BytesIO(base64.b64decode(s.split(',',1)[1]))).convert('RGB')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--no-zygote','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--in-process-gpu','--num-raster-threads=1'])
 context=browser.new_context(viewport={'width':320,'height':240},device_scale_factor=1,service_workers='block')

 for id in ids:
  try:
   # The calculation runs independently. Don't capture a placeholder.
   while True:
    try:
     data=json.loads((ROOT/'models/myosim'/f'{id}.json').read_text())
     if 'scope' in data['samples'][0]:break
    except (OSError,ValueError,KeyError):pass
    time.sleep(.4)
   page=context.new_page()
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda msg:print('CONSOLE',id,msg.type,msg.text,flush=True) if msg.type in ('error','warning') else None)
   page.on('requestfailed',lambda r:print('FAILED REQUEST',r.url,r.failure,flush=True))
   page.goto(f'{base}/exercises/{id}/?preview=anatomy',wait_until='domcontentloaded')
   page.wait_for_function('typeof window.__gymPreview==="function"',timeout=40000)
   # Static image and animation rendered in the same actual interactive scene.
   page.set_viewport_size({'width':640,'height':480})
   page.wait_for_function('document.querySelector("canvas")?.width===640')
   static=decode(page.evaluate('window.__gymPreview(null,"anatomy")'))
   static.save(ROOT/'previews'/f'{id}-anatomy.webp',quality=84,method=4)
   atlas=decode(page.evaluate('window.__gymAtlas()'))
   if atlas.size!=(640,480):raise RuntimeError('Unexpected atlas size')
   atlas.save(ROOT/'previews'/f'{id}-loop.webp',quality=78,method=4)
   if errors:raise RuntimeError(errors)
   print('OK',id,flush=True)
  except Exception as e:
   print('FAIL',id,repr(e),flush=True)
  finally:
   if 'page' in locals():page.close()
 browser.close()
server.shutdown()
