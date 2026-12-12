"""Assemble the offline page. No packages or network required."""
import base64
from pathlib import Path

here = Path(__file__).resolve().parent
def source(name):
    return (here / name).read_text(encoding='utf-8')

font = base64.b64encode((here/'space.woff2').read_bytes()).decode('ascii')
css = source('style.css').replace('/* FONT */',font)
modules = ['classic','lander','art','catalog','replay','semantics','atari-a','atari-b','atari-c','controls','display','play']
js = '\n'.join(source(module+'.js') for module in modules)
page = source('app.html').replace('/* STYLES */',css).replace('/* PLANCK */',source('planck.min.js')).replace('/* MODULES */',js)
page += '\n<!-- Space Grotesk license\n' + source('FONT-LICENSE.txt').replace('--','- -') + '\n-->\n'
(here / '20261212_rl_arcade.html').write_text(page, encoding='utf-8')
