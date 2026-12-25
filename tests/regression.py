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
def state():
    return json.loads(t.evaluate('localStorage.getItem("repflow.v2")'))

click("Pular")
other=t.context.new_page()
other.goto(t.url)
other.get_by_text("Iniciar treino",exact=True).first.wait_for()
click('Iniciar treino')
field('kg 1','-20')
field('reps 1','10')
click('Concluir série')
t.wait_for_timeout(400)
assert not state()['active']['items'][0]['sets'][0]['done']
field('kg 1','20')
field('reps 1','-10')
click('Concluir série')
t.wait_for_timeout(400)
assert not state()['active']['items'][0]['sets'][0]['done']
field('reps 1','10')
click('Concluir série')
assert state()['active']['items'][0]['sets'][0]['done']
snap('negative inputs')
click('Encerrar')
click('Confirmar')
see('Voltar ao início')
before=state()
assert len(before['history'])==1
other.get_by_text("Perfil",exact=True).first.click()
other.get_by_label('Como podemos te chamar?',exact=True).fill('Test')
other.get_by_text("Outra aba",exact=False).first.wait_for(timeout=3000)
assert state()==before
other.close()
snap('stale tab')
t.reload()
click("Iniciar treino")
field('kg 1','132')
field('reps 1','10')
t.wait_for_timeout(400)
before=state()
t.evaluate("""()=>{Storage.prototype.setItem=()=>{throw new DOMException("full","QuotaExceededError")}}""")
click('Concluir série')
t.wait_for_timeout(300)
body=t.locator("body").inner_text()
assert state()==before and "Falha ao salvar" in body and "Novo recorde!" not in body and "Primeira marca!" not in body, body[-250:]
snap('quota')
t.reload()
click("Continuar treino")
field('kg 1','130')
t.wait_for_timeout(400)
before=state()
t.evaluate("""()=>localStorage.setItem('repflow.v2','{bad')""")
t.reload()
click("Usar cópia local")
click("Confirmar recuperação")
see("Continuar treino")
assert state()==before
snap('recovery')
click("Continuar treino")
click("Próximo exercício →")
t.wait_for_timeout(450)
assert "Puxada alta" in t.locator("body").inner_text()
if t.get_by_text("Fotos",exact=True).count(): click("Fotos")
click("Posição 2")
t.wait_for_function('Array.from(document.images).some(im=>im.src.startsWith("data:image/webp")&&im.naturalWidth)')
snap('second movement')
assert not errors
b.close()
tool.stop()
