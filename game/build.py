"""Ubah cerita/naskah.md menjadi story.js. Jalankan: python3 game/build.py"""
import re, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
lines = (root/'cerita/naskah.md').read_text(encoding='utf-8').split('\n')
# kalimat syarat boleh ditulis bebas; kata kuncinya menentukan penandanya
KUNCI = {'lilin':'lilin', 'imam':'imam', 'kanal':'kanal', 'maksa':'dipaksa', 'gudang':'gudang', 'terluka':'terluka', 'damai':'damai', 'Ilyra':'jalur', 'surat':'surat'}
def penanda(kalimat):
    ada = [v for k, v in KUNCI.items() if k in kalimat]
    assert len(ada) == 1, ('syarat tidak dikenali', kalimat)
    return ada[0]
STAT = {'Emas','Gandum','Rakyat','Tentara','Dewa','Istana'}
out, endings, branch, i, end = [], [], None, 0, None
flag = None
def add(node):
    if branch: node['if'] = branch
    if flag: node['f'] = flag
    out.append(node)
def clean(t): return re.sub(r'\*+', '', t).strip()
while i < len(lines):
    l = lines[i].strip(); i += 1
    if l.startswith('### AKHIR CERITA'): break
    if not l or l.startswith('# ') or l.startswith('## '): continue
    if l == '---': branch = flag = None; continue
    m = re.match(r'\*\*Jika (belum )?tahu (\w+):\*\*', l)
    if m: flag = [m[2], 0 if m[1] else 1]; continue
    m = re.match(r'\*\*Jika (?:pemain|Amenra) (.+):\*\*$', l)
    if m: flag = [penanda(m[1]), 0 if re.search(r'\bbelum\b', m[1]) else 1]; continue
    m = re.match(r'\*\*Akibat:\*\*\s*\*\((.+)\)\*', l)
    if m: add({'t':'fx','fx':[[p.split()[0], int(p.split()[1])] for p in m[1].split(', ')]}); continue
    if l.startswith('### '): add({'t':'chapter','x':l[4:].title().replace('Bab','Bab')}); continue
    m = re.match(r'\*\*(Latar|Adegan[^:]*):\s*(.+?)\*\*$', l)
    if m: branch = flag = None; add({'t':'scene','x':m[2].rstrip('.')}); continue
    m = re.match(r'\*\*Jika memilih (\d):\*\*', l)
    if m: branch = [sum(n['t']=='choice' for n in out)-1, int(m[1])-1]; continue
    if l == '**Selanjutnya:**': branch = flag = None; continue
    if l.startswith('**PILIHAN AKHIR'):
        add({'t':'final'})
        while i < len(lines) and not lines[i].startswith('---'): i += 1
        continue
    if l.startswith('**PILIHAN PEMAIN'):
        opts = []
        while i < len(lines):
            s = lines[i].strip()
            m = re.match(r'\d\.\s*"(.+)"$', s)
            if not s: i += 1
            elif m: opts.append({'x':m[1], 'fx':[]}); i += 1
            elif s.startswith('*('):
                for part in s.strip('*()').split(', '):
                    f = re.match(r'(Kepercayaan )?(\w+) ([+-]\d+)$', part)
                    assert f and (f[1] or f[2] in STAT), s
                    opts[-1]['fx'].append([f[2], int(f[3])])
                i += 1
            elif s.startswith('**Hasil:**'): opts[-1]['after'] = clean(s.split(':**',1)[1]); i += 1
            elif s.startswith(('**Tandai:**', '**Penanda:**')): opts[-1]['flag'] = s.split(':**',1)[1].strip(); i += 1
            elif s.startswith('**Syarat:**'):
                why = s.split(':**',1)[1].strip().rstrip('.')
                opts[-1]['need'] = penanda(why); opts[-1]['why'] = why.replace('pemain telah memperoleh ', ''); i += 1
            elif s.startswith('**Butuh:**'):
                k, why = s.split(':**',1)[1].strip().split(', ', 1); opts[-1]['need'] = k; opts[-1]['why'] = why; i += 1
            else: break
        add({'t':'choice','o':opts}); continue
    m = re.match(r'\*\*([^*:]+):\*\*\s*(.+)', l)
    if m:
        who = m[1].strip(); thought = 'dalam hati' in who
        who = re.sub(r'\s*\(.*?\)', '', who)
        add({'t':'say','w':who,'x':clean(m[2]), **({'th':1} if thought else {})}); continue
    add({'t':'say','w':'','x':clean(l)})
cur = None
for l in lines[i:]:
    l = l.strip()
    m = re.match(r'\*\*(\d)\. (.+?)\*\*', l)
    if m: cur = {'n':m[2].title(), 'p':[]}; endings.append(cur); continue
    if l.startswith('### ') or l == '**PENUTUP**': cur = 'close' if 'PENUTUP' in l else None; 
    if l == '**PENUTUP**': closing = []; cur = closing; continue
    if not l or l.startswith(('#','---','Syarat','- ')) or cur is None or cur == 'close': continue
    (cur if isinstance(cur, list) else cur['p']).append(clean(l))
closing = [c.replace('Narator: ','') for c in closing if c != 'TAMAT']
for e in endings: e['p'] = [p.replace('Narator: ','') for p in e['p']]
tandai = {o['flag'] for n in out if n['t']=='choice' for o in n['o'] if 'flag' in o}
pakai = {o['need'] for n in out if n['t']=='choice' for o in n['o'] if 'need' in o} | {n['f'][0] for n in out if 'f' in n}
assert len(endings) == 6 and pakai <= tandai, (len(endings), pakai - tandai)
(root/'game/story.js').write_text('const STORY=%s;\n' % json.dumps({'nodes':out,'endings':endings,'closing':closing}, ensure_ascii=False, separators=(',',':')), encoding='utf-8')
print(len(out), 'baris')
