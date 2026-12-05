import sys,json
from pathlib import Path
sys.path.insert(0,'/Users/leeyto/.agents/skills/papercraft/scripts')
from capture import serve
from playwright.sync_api import sync_playwright
out=Path('outputs/blackfield-popup/frames/clean-qa');out.mkdir(exist_ok=True)
port,_=serve('outputs/blackfield-popup',{})
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':1440,'height':900});errors=[];report={}
 page.on('pageerror',lambda e:(errors.append(str(e)),print(str(e),flush=True)))
 page.on('console',lambda m:(errors.append(m.text),print(m.text,flush=True)) if m.type=='error' else None)
 def load(query):
  page.goto(f'http://127.0.0.1:{port}/?capture&'+query);page.wait_for_function('window.__papercraft?.ready',timeout=120000);page.evaluate('__papercraft.restart();__papercraft.step(3.2)')
 def snap(name):
  print('capture '+name,flush=True);report[name]=page.evaluate('({clips:__papercraft.clips(),hero:__blackfield.hero()})');page.screenshot(path=str(out/(name+'.png')))
 for a in [0,90,180]:load('test&angle='+str(a));snap('test-'+str(a))
 load('test&angle=180');page.evaluate('__blackfield.macro(2);__papercraft.step(2)');snap('test-shadow')
 for a in [0,90,180]:load('angle='+str(a));snap('field-'+str(a))
 load('angle=180');snap('walk-before');page.evaluate('__papercraft.steer(0,1);__papercraft.step(.7)');snap('walk-after');page.evaluate('__papercraft.steer(0,0);__blackfield.turn();__papercraft.step(.85)');snap('turn')
 report['turnSweep']=[]
 for i in range(18):
  page.evaluate('__papercraft.step(.1)');report['turnSweep'].append(page.evaluate('__papercraft.clips()'))
 load('angle=180');page.evaluate('__blackfield.macro(8);__papercraft.step(2)');snap('macro')
 page.set_viewport_size({'width':390,'height':844})
 for a in [0,180]:load('angle='+str(a));snap('mobile-'+str(a))
 report['errors']=errors;(out/'validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report));b.close()
