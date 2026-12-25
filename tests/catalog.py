from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import json
from PIL import Image
folder = TemporaryDirectory()
out = Path(folder.name)
tool = sync_playwright().start()
b = tool.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox', '--disable-gpu'])
t = b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True).new_page()
t.set_default_timeout(8500)
errors = []
t.on('pageerror', lambda e: (print('ERR', str(e)[:180]), errors.append(str(e)[:100])))
t.on('console', lambda m: print(m.text[:120]) if m.type == 'error' else None)
t.context.set_offline(True)
t.goto(Path('../RepFlow-'+json.loads(Path('package.json').read_text())['version']+'.html').resolve().as_uri())

def click(txt):
    t.get_by_text(txt, exact=True).first.click()

def field(k, v):
    t.get_by_label(k, exact=True).first.fill(v)

def snap(k):
    t.wait_for_timeout(450)
    assert t.evaluate('document.documentElement.scrollWidth<=window.innerWidth'), k
    print('passed', k)

def btn(s):
    t.get_by_role('button', name=s, exact=True).first.click()

def see(s):
    t.get_by_text(s, exact=True).first.wait_for()

def back():
    btn('Voltar')
def upload(button):
    with t.expect_file_chooser() as c:
        click(button)
    c.value.set_files(Path('assets/icon.png').resolve())
    see('Salvar registro')
    t.wait_for_timeout(400)
    click('Salvar registro')
    see('Trocar foto')
    t.wait_for_timeout(400)

def history():
    return json.loads(t.evaluate('localStorage.getItem("repflow.v2")'))['history']
def state():
    return json.loads(t.evaluate('localStorage.getItem("repflow.v2")'))
import subprocess
library=json.loads(subprocess.check_output(['node','--experimental-strip-types','--input-type=module','-e','import {library} from "./src/catalog.ts";console.log(JSON.stringify(library))']))
click('Pular')
d=state()
d['plans'][0]['items']=[dict(d['plans'][0]['items'][0],id=x['id']) for x in library]
t.evaluate('(d)=>localStorage.setItem("repflow.v2",JSON.stringify(d))',d)
t.reload()
click('Iniciar treino')
for i,x in enumerate(library):
    see(x['name'].split('|')[0])
    see('Pausar')
    see('HOLO')
    assert t.locator('svg path').count()>15 or t.locator('img[src^="data:image/jpeg"]').count()>0,x
    assert not errors
    if (i+1)%25==0: print('rendered',i+1)
    if i+1<len(library):click('Próximo exercício →')
b.close()
