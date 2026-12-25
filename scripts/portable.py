from pathlib import Path
import base64,json,re
d=Path("dist")
js=next((d/"_expo/static/js/web").glob("*.js")).read_text()
mime={".jpg":"image/jpeg",".png":"image/png",".ttf":"font/ttf",".webp":"image/webp"}
files={"/"+p.relative_to(d).as_posix():p for p in (d/"assets").rglob("*") if p.is_file() and p.suffix in mime}
def embed(m):
    p=files[m[0]]
    return "data:"+mime[p.suffix]+";base64,"+base64.b64encode(p.read_bytes()).decode()
js=re.sub("|".join(map(re.escape,files)),embed,js)
if js.count("data:image/webp;base64,")<400 or '"/assets/' in js:
    raise ValueError("Incomplete offline exercise library")
html,count=re.subn('<script src=.*?</script>',lambda m:'<script>'+js.replace('</script',r'<\/script')+'</script>',(d/'index.html').read_text())
if count!=1:raise ValueError('Unexpected script count')
version=json.loads(Path('package.json').read_text())['version']
Path(f'../RepFlow-{version}.html').write_text(html.replace('lang="en"','lang="pt-BR"'))
