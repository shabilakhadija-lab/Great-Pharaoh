"""Gabungkan game menjadi satu berkas HTML: python3 game/bundle.py keluaran.html"""
import base64, json, pathlib, sys
g = pathlib.Path(__file__).resolve().parent
imgs = {f.stem: 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode() for f in sorted((g/'img').glob('*.webp'))}
html = (g/'index.html').read_text(encoding='utf-8')
story = (g/'story.js').read_text(encoding='utf-8')
html = html.replace('<script src="story.js"></script>', '<script>window.IMGS=%s;\n%s</script>' % (json.dumps(imgs), story.replace('</', '<\\/')))
seni = (g/'seni.js').read_text(encoding='utf-8')
html = html.replace('<script src="seni.js"></script>', '<script>%s</script>' % seni.replace('</', '<\\/'))
ng = (g/'negeri.js').read_text(encoding='utf-8')
html = html.replace('<script src="negeri.js"></script>', '<script>%s</script>' % ng.replace('</', '<\\/'))
js = (g/'istana.js').read_text(encoding='utf-8')
html = html.replace('<script src="istana.js"></script>', '<script>%s</script>' % js.replace('</', '<\\/'))
pathlib.Path(sys.argv[1]).write_text(html, encoding='utf-8')
