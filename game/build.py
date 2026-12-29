"""Ubah cerita/naskah.md menjadi story.js. Jalankan: python3 game/build.py"""
import re, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
lines = (root/'cerita/naskah.md').read_text(encoding='utf-8').split('\n')
STAT = {'Emas','Gandum','Rakyat','Tentara','Dewa','Istana'}
out, endings, branch, i, end = [], [], None, 0, None
def add(node):
    if branch: node['if'] = branch
    out.append(node)
def clean(t): return re.sub(r'\*+', '', t).strip()
while i < len(lines):
    l = lines[i].strip(); i += 1
    if l.startswith('### AKHIR CERITA'): break
    if not l or l.startswith('# ') or l.startswith('## '): continue
    if l == '---': branch = None; continue
    if l.startswith('### '): add({'t':'chapter','x':l[4:].title().replace('Bab','Bab')}); continue
    m = re.match(r'\*\*(Latar|Adegan[^:]*):\s*(.+?)\*\*$', l)
    if m: branch = None; add({'t':'scene','x':m[2].rstrip('.')}); continue
    m = re.match(r'\*\*Jika memilih (\d):\*\*', l)
    if m: branch = [sum(n['t']=='choice' for n in out)-1, int(m[1])-1]; continue
    if l == '**Selanjutnya:**': branch = None; continue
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
                    f = re.match(r'(Kepercayaan )?(\w+) ([+-]\d+)(.*)', part)
                    if f and (f[1] or f[2] in STAT) and 'pada Bab' not in f[4]:
                        opts[-1]['fx'].append([f[2], int(f[3])])
                    elif 'strategi rahasia pada' in part: opts[-1]['flag'] = 'strategi'
                    elif 'strategi rahasia telah' in part: opts[-1]['need'] = 'strategi'
                    elif 'pada Bab 5' in part: opts[-1]['flag'] = 'kanal'
                    elif 'terluka' in part: opts[-1]['flag'] = 'pimpin'
                i += 1
            elif s.startswith('**Hasil:**') or s.startswith('**Petunjuk:**'):
                opts[-1]['after'] = clean(s.split(':**',1)[1]); i += 1
            elif s.startswith('**Konsekuensi:**'): opts[-1]['flag'] = 'paksa'; i += 1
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
assert len(endings) == 6 and sum(n['t']=='choice' for n in out) == 9, (len(endings), sum(n['t']=='choice' for n in out))
(root/'game/story.js').write_text('const STORY=%s;\n' % json.dumps({'nodes':out,'endings':endings,'closing':closing}, ensure_ascii=False, separators=(',',':')), encoding='utf-8')
print(len(out), 'baris')
