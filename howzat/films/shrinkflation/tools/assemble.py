"""Build index.html from src/ (head, page, tail, composite, render) and the library demo's engine (lines 36-304 of
styles/ipad-sketch/demo/index.html: palette helpers through arrow()). Run: LIB=<library> python3 tools/assemble.py"""
import os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
demo = open(os.path.join(LIB, 'styles/ipad-sketch/demo/index.html')).read().split('\n')
engine = '\n'.join(demo[35:304]).replace("let R = mulberry(20261031);", "let R = mulberry(20261214);")
src = lambda n: open(os.path.join(HERE, 'src', n)).read()
open(os.path.join(HERE, 'index.html'), 'w').write(src('head.html') + engine + '\n' + src('page.js') + src('tail.js') + '\n' + src('composite.js') + '\n' + src('render.js'))
print('index.html built')
