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
click('Pular')
click('Iniciar treino')
field('kg 1','23')
field('reps 1','9')
btn('Foto do treino')
with t.expect_file_chooser() as c:
    click('Câmera')
assert c.value.element.get_attribute('capture')=='user'
c.value.set_files([])
upload('Galeria')
pic=state()['active']['picture']
click('Voltar ao treino')
back()
click('Perfil')
with t.expect_download() as file:
    click('Exportar backup JSON')
file.value.save_as(out/'backup.json')
data=json.loads((out/'backup.json').read_text())
assert len(data['photos'][data['active']['picture']])==2
click('Apagar dados locais')
click('Confirmar')
click('Pular')
click('Perfil')
with t.expect_file_chooser() as chooser:
    click('Importar backup ou ficha')
chooser.value.set_files(out/'backup.json')
click('Confirmar')
click('Continuar treino')
btn('Foto do treino')
see('Trocar foto')
assert state()['active']['picture']!=pic
t.wait_for_function('Array.from(document.images).some(i=>i.src.startsWith("data:image/jpeg")&&i.naturalWidth>0)')
click('Voltar ao treino')
btn('Pausar treino')
click('Descartar')
click('Confirmar')
see('Iniciar treino')
assert not state().get('active')
snap('active backup, restore and discard')
assert not errors
b.close()
