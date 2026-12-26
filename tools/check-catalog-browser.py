"""Mobile-layout and real WebGL smoke test; takes same three asset paths as render-catalog-previews.py."""
# Import shared local server/asset routing without starting the render loop.
from pathlib import Path
src=Path(__file__).with_name('render-catalog-previews.py').read_text()
exec(compile(src.split('with sync_playwright() as pw:')[0],str(Path(__file__).with_name('render-catalog-previews.py')),'exec'))
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--no-zygote','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--in-process-gpu','--num-raster-threads=1'])
 ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,service_workers='block')
 for id in (sys.argv[4:] or ['seated-dumbbell-curl','standing-dumbbell-squat','cable-parallel-grip-standing-row','lat-pulldown-wide']):
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'{base}/exercises/{id}/',wait_until='domcontentloaded')
  page.wait_for_function('document.querySelector("#controls").disabled===false',timeout=90000)
  assert page.locator('#play').inner_text()=='Пауза'
  page.wait_for_function('Number(document.querySelector("#timeline").value)>20',timeout=20000)
  page.locator('#play').click()
  assert page.locator('#play').inner_text()=='Пуск'
  position=page.locator('#timeline').input_value()
  page.wait_for_timeout(250)
  assert page.locator('#timeline').input_value()==position
  page.locator('#play').click()
  page.wait_for_function('(position)=>document.querySelector("#timeline").value!==position',arg=position,timeout=20000)
  assert page.locator('#model-muscles li').count()>0
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  canvas=page.locator('canvas');assert canvas.count()==1
  page.locator('#timeline').evaluate('(e)=>{e.value="500";e.dispatchEvent(new Event("input",{bubbles:true}));}')
  assert '—' in page.locator('#model-muscles').inner_text() or 'Н' in page.locator('#model-muscles').inner_text()
  page.locator('[data-view="back"]').click();page.locator('#zoom-in').click();page.locator('#zoom-reset').click()
  assert not errors,errors
  page.screenshot(path='/tmp/gym-mobile-'+id+'.png',full_page=False,timeout=90000)
  print('MOBILE OK',id,flush=True)
  page.close()
 browser.close()
server.shutdown()
