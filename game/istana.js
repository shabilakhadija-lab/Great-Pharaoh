/* Istana isometrik (tahap 1). Semua gambar dibuat dengan kode. */
(()=>{
const W=426,H=240,TW=32,TH=16,N=26,KEY='greatpharaoh-istana-v1';
const app=document.getElementById('app');
const root=document.createElement('div');root.id='istana';root.style.display='none';
root.innerHTML=`<canvas width="${W}" height="${H}"></canvas>
<div class="is-top"><div class="is-chip" id="isClock"></div><div class="is-chip" id="isStat"></div><div class="is-chip" id="isRoom"></div></div>
<div class="is-btns"><button id="isAgenda">Agenda</button><button id="isWait">Lewati waktu</button><button id="isExit">Judul</button></div>
<button id="isAct" class="px" hidden></button><div id="isMsg" hidden></div><div id="isDlg" class="px" hidden></div>`;
app.appendChild(root);
const css=document.createElement('style');css.textContent=`
#istana{position:absolute;inset:0;z-index:40;background:#1a110a}
#istana canvas{width:1280px;height:720px;image-rendering:pixelated;display:block;touch-action:none}
.is-top{position:absolute;left:10px;top:10px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none}
.is-chip{background:#10203fdd;border:2px solid #d9a441;border-radius:8px;color:#fbe9bd;font-size:18px;padding:6px 14px}
.is-btns{position:absolute;right:10px;top:10px;display:flex;gap:8px}
.is-btns button{background:#10203fdd;border:2px solid #d9a441;border-radius:8px;color:#fbe9bd;font-size:18px;padding:8px 16px}
#isAct{position:absolute;right:24px;bottom:24px;font-size:24px;padding:18px 28px;font-weight:700}
#isMsg{position:absolute;left:50%;top:150px;transform:translateX(-50%);background:#24160bee;border:2px solid #d9a441;border-radius:6px;color:#fff;font-size:19px;padding:8px 18px;max-width:900px;text-align:center;pointer-events:none}
#isDlg{position:absolute;left:190px;bottom:20px;width:900px;max-height:620px;overflow-y:auto;padding:22px 28px;font-size:22px;line-height:1.45}
#isDlg h3{font-size:24px;margin-bottom:8px;color:#7a2e1c}
#isDlg button{display:block;width:100%;text-align:left;margin-top:10px;padding:10px 16px;font-size:20px;background:#fff3d4;border:2px solid #1f7a78;border-radius:6px}`;
document.head.appendChild(css);
const q=s=>root.querySelector(s),cv=q('canvas'),g=cv.getContext('2d');

/* ---------- peta ---------- */
const ROOMS=[['Kamar Paroh',0,0,7,7,'#c9a36b','#bd975f'],['Pemandian',9,0,16,7,'#9fc3c0','#90b6b4'],['Balkon Nil',18,0,25,7,'#d8c29a','#ceb78d'],
 ['Ruang Tahta',0,9,11,17,'#e0c48a','#d5b87c'],['Aula Makan',13,9,25,17,'#b98a5e','#ae8055'],['Taman Teratai',0,19,25,25,'#7f9e4e','#769447']];
const roomAt=(x,y)=>ROOMS.find(r=>x>=r[1]&&x<=r[3]&&y>=r[2]&&y<=r[4]);
const DOORS=new Set(['3,8','4,8','12,8','13,8','8,3','8,4','17,3','17,4','12,12','12,13','4,18','5,18','18,18','19,18','20,8','21,8']);
const wall=new Set();
for(let i=0;i<N;i++){wall.add(i+',8');wall.add(i+',18')}
for(let y=0;y<8;y++){wall.add('8,'+y);wall.add('17,'+y)}
for(let y=9;y<18;y++)wall.add('12,'+y);
DOORS.forEach(d=>wall.delete(d));
/* benda: [jenis,x,y,lebar,dalam,aktivitas] */
const OBJ=[['bed',1,1,3,2,'tidur'],['chest',6,1,1,1,'busana'],['table',1,5,1,1],['lamp',5,1,1,1],['curtain',7,6,1,1],
 ['tub',11,2,3,2,'mandi'],['jar',10,6,1,1],['jar',15,1,1,1],['table',15,6,1,1],['pot',9,1,1,1],
 ['water',18,0,8,2],['rail',18,2,8,1,'balkon'],['couch',23,5,2,1],['pot',18,6,1,1],
 ['throne',4,9,2,2,'sidang'],['pillar',1,11,1,1],['pillar',1,14,1,1],['pillar',9,11,1,1],['pillar',9,14,1,1],['lamp',2,9,1,1],['lamp',8,9,1,1],['carpet',4,11,2,6],
 ['feast',17,12,6,2,'makan'],['jar',24,9,1,1],['jar',24,16,1,1],['lamp',14,9,1,1],
 ['pond',9,21,8,3,'teratai'],['palm',2,20,1,1],['palm',6,24,1,1],['palm',20,20,1,1],['palm',23,23,1,1],['flower',4,22,1,1],['flower',18,24,1,1],['flower',22,21,1,1],['statue',1,24,1,1],['statue',24,19,1,1]];
const solid=new Set(wall);
OBJ.forEach(o=>{if(o[0]!=='carpet')for(let x=0;x<o[3];x++)for(let y=0;y<o[4];y++)solid.add((o[1]+x)+','+(o[2]+y))});
const free=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&!solid.has(x+','+y);
function path(sx,sy,tx,ty){ // BFS; menuju petak bebas terdekat dari tujuan
 const prev=new Map([[sx+','+sy,null]]),que=[[sx,sy]];let best=[sx,sy],bd=1e9;
 while(que.length){const[x,y]=que.shift(),d=Math.hypot(x-tx,y-ty);if(d<bd){bd=d;best=[x,y]}if(!d)break;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(free(nx,ny)&&!prev.has(k)){prev.set(k,[x,y]);que.push([nx,ny])}}}
 const out=[];for(let c=best;c&&!(c[0]===sx&&c[1]===sy);c=prev.get(c[0]+','+c[1]))out.unshift(c);return out;
}

/* ---------- sprite tokoh ---------- */
const SKIN='#b97a4e',INK='#2a1a10',GOLD='#f2c14e',LAPIS='#1d4e89',LINEN='#f4ecd8';
function sprite(o,frame,back){
 const c=document.createElement('canvas');c.width=18;c.height=30;const k=c.getContext('2d');
 const r=(x,y,w,h,col)=>{k.fillStyle=col;k.fillRect(x,y,w,h)};
 const skin=o.skin||SKIN,legA=frame===1?1:0,legB=frame===2?1:0;
 r(6,22,3,6-legA,skin);r(10,22,3,6-legB,skin);r(5,28-legA,4,2,INK);r(10,28-legB,4,2,INK);
 r(5,14,8,7,o.top||skin);r(3,14,2,8,skin);r(13,14,2,8,skin);r(3,18,2,1,GOLD);r(13,18,2,1,GOLD);
 if(o.dress){r(5,19,8,7,o.cloth);r(4,24,10,3,o.cloth)}else{r(5,20,8,5,o.cloth)}
 r(5,20,8,1,o.belt||GOLD);r(8,21,2,o.dress?6:4,o.belt||GOLD);
 r(5,14,8,2,o.collar||GOLD);r(6,15,6,1,'#2f9c95');
 r(4,3,10,10,skin);r(6,13,6,1,skin);
 if(!o.bald){r(3,2,12,4,o.hair||INK);r(3,6,2,o.long?11:5,o.hair||INK);r(13,6,2,o.long?11:5,o.hair||INK)}
 if(back){if(!o.bald){r(3,2,12,o.long?14:9,o.hair||INK)}}else{r(6,8,2,2,INK);r(10,8,2,2,INK);r(8,11,2,1,'#8a4a33')}
 if(o.band)r(3,4,12,2,o.band);
 if(o.crown){r(3,0,12,4,LAPIS);r(2,4,2,10,LAPIS);r(14,4,2,10,LAPIS);r(3,3,12,1,GOLD);r(8,0,2,3,GOLD);r(2,7,2,1,GOLD);r(14,7,2,1,GOLD);r(2,11,2,1,GOLD);r(14,11,2,1,GOLD)}
 if(o.spear){r(16,2,1,27,'#7a5230');r(15,0,3,4,'#c9ced6')}
 return c;
}
const cache=new Map();
function spr(look,f,b){const k=JSON.stringify(look)+f+b;if(!cache.has(k))cache.set(k,sprite(look,f,b));return cache.get(k)}
const OUTFITS=[['Harian',{cloth:LINEN,crown:1}],['Upacara',{cloth:'#e9b949',top:'#f4ecd8',crown:1,belt:'#9b2d30'}],['Santai',{cloth:'#2f6f8f',band:GOLD,long:1}]];

/* jadwal: posisi untuk [pagi, siang, sore, malam] */
const NPC=[
 ['Pengawal Bek','guard',{cloth:'#9b2d30',band:LINEN,spear:1,bald:1},[[2,12],[2,12],[2,16],[2,7]],['Gerbang aman, Yang Mulia.','Hamba berjaga sampai fajar.']],
 ['Pengawal Seti','guard',{cloth:'#9b2d30',band:GOLD,spear:1},[[8,12],[8,12],[8,16],[6,7]],['Hidup Paroh!','Latihan prajurit berjalan baik.']],
 ['Pelayan Ipi','servant',{cloth:LINEN,band:'#2f9c95'},[[4,4],[15,11],[21,15],[15,5]],['Air mandi Yang Mulia sudah hangat.','Ampun, tadi hamba hampir menjatuhkan vas.']],
 ['Dayang Merit','servant',{cloth:'#d9e7e4',dress:1,long:1},[[11,5],[10,5],[4,3],[14,6]],['Minyak teratai sudah siap.','Harumnya cocok untuk audiensi.']],
 ['Juru Masak Huya','cook',{cloth:'#c98a4b',bald:1},[[16,11],[23,11],[16,15],[23,16]],['Roti baru matang, Yang Mulia.','Malam ini ada ikan Nil dan kurma.']],
 ['Pemusik Nebet','musician',{cloth:'#7b4ea3',dress:1,long:1},[[10,22],[23,13],[23,13],[22,5]],['Mau hamba mainkan harpa?','Lagu ini tentang banjir Nil.']],
 ['Tukang Kebun Ani','gardener',{cloth:'#5f7d3a',band:'#a67c45',bald:1},[[5,21],[20,23],[7,22],[2,23]],['Teratai biru mekar pagi ini.','Hamba menemukan bunga yang langka!']],
 ['Wazir Ptahmose','gov',{cloth:LINEN,dress:1,hair:'#cfcac0'},[[7,12],[7,11],[20,11],[10,16]],['Laporan gudang sudah hamba catat.','Pedagang membawa barang dari negeri jauh.']],
 ['Imam Agung Hapu','priest',{cloth:'#d8b25a',dress:1,bald:1},[[3,12],[10,20],[3,12],[2,10]],['Ra memberkati hari Anda.','Festival Amun sudah dekat.']],
 ['Nefret','family',{cloth:LINEN,dress:1,long:1,band:GOLD,skin:'#e0ad85'},[[19,4],[20,11],[12,21],[20,4]],['Khaem rajin berlatih, Yang Mulia.','Hamba senang Anda menyempatkan waktu.','Di sisi Anda, hamba merasa tenang.']],
 ['Satiah','family',{cloth:'#b5523b',dress:1,long:1,hair:'#8a3b22',skin:'#e0ad85'},[[14,24],[19,11],[8,20],[21,4]],['Meryt mencari Anda sejak tadi.','Duduklah sebentar bersama kami.','Senyum Anda jarang terlihat akhir-akhir ini.']],
 ['Ilyra','family',{cloth:'#bfe3e8',dress:1,long:1,hair:'#d9d4c7',skin:'#eec3a0'},[[22,4],[22,11],[22,4],[24,5]],['Nil mengingatkan hamba pada rumah.','Gurun menyimpan banyak cerita.','Hamba percaya kepada Anda.']],
 ['Tiye','family',{cloth:'#2e7d5b',dress:1,long:1,hair:'#1f1730',skin:'#e0ad85'},[[6,4],[18,15],[17,22],[6,3]],['Senu tidur nyenyak semalam.','Terima kasih sudah menjenguk.','Anda ayah yang baik.']],
 ['Pangeran Khaem','family',{cloth:LINEN,band:GOLD,small:1},[[7,21],[17,15],[14,20],[5,5]],['Ayah, lihat ayunan pedangku!','Kapan aku boleh naik kereta?','Aku ingin seperti Ayah.']],
 ['Putri Meryt','family',{cloth:'#e88aa0',dress:1,small:1},[[13,20],[21,15],[16,20],[3,4]],['Ayah, rubahku lari lagi!','Aku petikkan bunga untuk Ayah.','Aku sayang Ayah.']]
].map(([name,role,look,at,say])=>({name,role,look,at,say,x:at[0][0],y:at[0][1],px:at[0][0],py:at[0][1],p:[],flip:0,back:0,bub:'',bt:0}));

/* ---------- keadaan ---------- */
const fresh=()=>({min:6*60,day:1,x:4,y:4,outfit:0,energi:80,kenyang:40,wibawa:50,done:{},aff:{},talk:{},bunga:0});
let S=fresh();try{S={...S,...JSON.parse(localStorage.getItem(KEY))}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const me={x:S.x,y:S.y,px:S.x,py:S.y,p:[],flip:0,back:0};
const AGENDA=[['bangun','Bangun pagi (ranjang)'],['mandi','Mandi (pemandian)'],['busana','Berpakaian (peti)'],['makan','Santap bersama (aula)'],['sidang','Sidang (singgasana)'],['teratai','Ke taman teratai'],['keluarga','Bicara dengan keluarga'],['balkon','Memandang Nil (balkon)']];
const phase=()=>{const h=S.min/60;return h<5||h>=20?3:h<11?0:h<16?1:2};
const PH=['Pagi','Siang','Sore','Malam'],SEASON=['Akhet (banjir)','Peret (tanam)','Shemu (panen)'];
const clamp=v=>Math.max(0,Math.min(100,v));
let msgT;function msg(t){const m=q('#isMsg');m.textContent=t;m.hidden=false;clearTimeout(msgT);msgT=setTimeout(()=>m.hidden=true,3200)}
function dlg(title,text,opts){
 const d=q('#isDlg');d.innerHTML='<h3></h3><div></div>';d.children[0].textContent=title;d.children[1].textContent=text;
 (opts||[['Tutup']]).forEach(([t,fn])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{d.hidden=true;fn&&fn();save();hud()};d.appendChild(b)});
 d.hidden=false;me.p=[];
}
function mark(k){if(!S.done[k]){S.done[k]=1;const left=AGENDA.filter(a=>!S.done[a[0]]).length;if(!left){S.wibawa=clamp(S.wibawa+10);msg('Semua agenda hari ini selesai. Wibawa +10')}}}
function pass(m){S.min+=m;while(S.min>=1440){S.min-=1440;S.day++;S.done={};S.talk={}}}

const CASES=[
 ['Seorang nelayan mengadu perahunya disita pemungut pajak.',[['Kembalikan perahunya',8,'Nelayan itu bersujud penuh syukur.'],['Pajak tetap harus dibayar',-3,'Hukum ditegakkan, tetapi ia pulang menangis.']]],
 ['Dua petani berebut saluran irigasi.',[['Bagi air bergiliran',7,'Keduanya menerima keputusan itu.'],['Berikan kepada yang membayar lebih',-10,'Kas bertambah, bisik-bisik buruk menyebar.']]],
 ['Utusan provinsi meminta keringanan upeti karena gagal panen.',[['Kurangi upeti musim ini',6,'Provinsi itu memuji kemurahan Anda.'],['Tolak permintaannya',-5,'Utusan pergi dengan wajah muram.']]],
 ['Imam meminta emas untuk memperbaiki pilar kuil.',[['Kabulkan',5,'Para imam mendoakan dinasti.'],['Tunda sampai panen',1,'Wazir mengangguk setuju.']]]];
const ACT={
 tidur:{label:()=>phase()===0&&!S.done.bangun?'Bangun & regangkan badan':'Tidur sampai pagi',run(){
  if(phase()===0&&!S.done.bangun){mark('bangun');S.energi=clamp(S.energi+5);return msg('Para pelayan membuka tirai. Selamat pagi, Yang Mulia.')}
  pass((1440-S.min+360)%1440||1440);S.energi=100;S.kenyang=clamp(S.kenyang-30);msg('Hari '+S.day+' dimulai.')}},
 mandi:{label:()=>'Mandi',run(){pass(30);S.energi=clamp(S.energi+10);mark('mandi');msg('Air hangat, kelopak teratai, dan minyak wangi.')}},
 busana:{label:()=>'Ganti busana',run(){dlg('Lemari busana','Pilih pakaian hari ini.',OUTFITS.map(([n],i)=>[n,()=>{S.outfit=i;pass(20);mark('busana');msg('Anda memakai busana '+n.toLowerCase()+'.')}]))}},
 makan:{label:()=>'Santap hidangan',run(){if(S.kenyang>85)return msg('Anda masih kenyang.');pass(45);S.kenyang=clamp(S.kenyang+45);mark('makan');msg('Roti, ikan bakar, kurma, dan anggur tersaji.')}},
 sidang:{label:()=>'Duduk di singgasana',run(){dlg('Singgasana','Apa yang ingin Anda lakukan?',[
  ['Dengarkan aduan rakyat',()=>{if(phase()===3)return msg('Sidang sudah ditutup. Datang lagi saat terang.');const c=CASES[(S.day+Math.floor(S.min/90))%CASES.length];
   setTimeout(()=>dlg('Aduan',c[0],c[1].map(([t,d,a])=>[t,()=>{pass(60);S.wibawa=clamp(S.wibawa+d);S.energi=clamp(S.energi-10);mark('sidang');msg(a+' Wibawa '+(d>0?'+':'')+d)}])))}],
  ['Mainkan cerita utama',()=>{hide();const o=load();start(o&&!o.done?o:fresh_story())}],['Nanti saja']])}},
 balkon:{label:()=>'Pandangi Sungai Nil',run(){pass(30);S.energi=clamp(S.energi+8);mark('balkon');msg(['Kabut pagi melayang di atas Nil.','Perahu pedagang melintas pelan.','Matahari terbenam mewarnai sungai keemasan.','Bintang memantul di air yang tenang.'][phase()])}},
 teratai:{label:()=>'Petik teratai',run(){pass(20);S.bunga++;mark('teratai');msg('Setangkai teratai biru. Bisa diberikan kepada keluarga ('+S.bunga+').')}}};
const fresh_story=()=>window.GP.fresh(),load=()=>window.GP.load(),start=s=>window.GP.start(s);

function talk(n){
 const a=S.aff[n.name]||0,fam=n.role==='family',line=n.say[fam?Math.min(n.say.length-1,Math.floor(a/30)):(S.day+phase())%n.say.length];
 const reward=d=>{S.aff[n.name]=clamp(a+d);if(fam)mark('keluarga')};
 const opts=[['Dengarkan dengan hangat',()=>{if(!S.talk[n.name]){S.talk[n.name]=1;reward(10);pass(15);msg(n.name+' tersenyum. Kedekatan +10')}else msg('Kalian sudah berbincang hari ini.')}]];
 if(fam&&S.bunga>0)opts.push(['Beri teratai',()=>{S.bunga--;reward(15);msg(n.name+' menerima bunga itu dengan gembira. Kedekatan +15')}]);
 opts.push(['Sudahi']);
 dlg(n.name+(fam?'  ·  kedekatan '+a:''),line,opts);
}

/* ---------- gambar ---------- */
let camx=0,camy=0,t=0;
const iso=(x,y)=>[(x-y)*TW/2-camx,(x+y)*TH/2-camy];
function poly(pts,c){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()}
function box(x,y,w,d,h,top,left,right,z=0){
 const a=iso(x,y),b=iso(x+w,y),c=iso(x+w,y+d),e=iso(x,y+d),up=(p,v)=>[p[0],p[1]-v];
 poly([up(e,z),up(c,z),up(c,z+h),up(e,z+h)],left);poly([up(b,z),up(c,z),up(c,z+h),up(b,z+h)],right);poly([up(a,z+h),up(b,z+h),up(c,z+h),up(e,z+h)],top);
}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
const DRAW={
 bed(x,y){box(x,y,3,2,8,'#8a5a2b','#6b431d','#7a4e24');box(x+.1,y+.1,2.8,1.8,5,LINEN,'#d8ccb0','#e6dcc2',8);box(x+1.2,y+.1,1.7,1.8,2,LAPIS,'#153a68','#1a4478',13);box(x,y,.3,2,22,GOLD,'#b8892c','#d6a63c')},
 chest(x,y){box(x,y,1,1,12,GOLD,'#8a5a2b','#a06b33');box(x+.2,y+.2,.6,.6,3,'#2f9c95','#227a74','#27877f',12)},
 table(x,y){box(x+.2,y+.2,.6,.6,9,'#a5713d','#6b431d','#7a4e24');const[a,b]=iso(x+.5,y+.5);R(a-4,b-17,3,7,'#2f9c95');R(a+1,b-15,3,5,GOLD)},
 lamp(x,y){const[a,b]=iso(x+.5,y+.5);R(a-1,b-22,2,22,'#8a6a2a');R(a-5,b-25,10,4,GOLD);const f=Math.sin(t*9+x)*2;R(a-3,b-31+f/2,6,6-f/2,'#ff9a2e');R(a-1,b-30,2,4,'#ffe27a')},
 curtain(x,y){box(x+.3,y,.3,1,34,'#efe6cf','#d9cdae','#e7dcc0')},
 tub(x,y){box(x,y,3,2,10,'#cfc7b4','#9e9683','#b3ab97');box(x+.3,y+.3,2.4,1.4,1,'#46b6c4','#46b6c4','#46b6c4',10);for(let i=0;i<4;i++){const[a,b]=iso(x+.7+i*.5,y+.6+(i%2)*.6);oval(a,b-11,3,1.5,'#f4a7c0')}},
 jar(x,y){const[a,b]=iso(x+.5,y+.5);oval(a,b-8,7,9,'#b06a3c');R(a-3,b-20,6,5,'#9a5a30');R(a-7,b-9,14,2,GOLD)},
 pot(x,y){const[a,b]=iso(x+.5,y+.5);box(x+.25,y+.25,.5,.5,8,'#b06a3c','#7d4624','#95542d');for(let i=-2;i<=2;i++)R(a+i*3,b-20+Math.abs(i)*2,2,12,'#3f7a3a');R(a-1,b-23,4,4,'#6fa8ff')},
 water(x,y,o){for(let i=0;i<o[3];i++)for(let j=0;j<o[4];j++){box(x+i,y+j,1,1,1,'#2a9bb5','#1f7d94','#238aa3');const[a,b]=iso(x+i+.5,y+j+.5);R(a-6+Math.sin(t*2+i+j*3)*4,b-1,7,1,'#9fe3ee')}const[a,b]=iso(x+(t*.3%8),y+.8);R(a-9,b-7,18,4,'#8a5a2b');R(a,b-24,1,17,'#6b431d');poly([[a+1,b-23],[a+12,b-10],[a+1,b-10]],LINEN)},
 rail(x,y,o){for(let i=0;i<o[3];i++){box(x+i+.4,y+.1,.2,.2,12,LINEN,'#c9bd9d','#ddd2b5');box(x+i,y+.1,1,.2,3,'#efe6cf','#c9bd9d','#ddd2b5',12)}},
 couch(x,y){box(x,y,2,1,8,'#9b2d30','#6f1f22','#82262a');box(x,y,2,.3,9,GOLD,'#b8892c','#d6a63c',8)},
 throne(x,y){box(x-.5,y,3,2.4,6,'#d8c08a','#a98f5c','#bfa36c');box(x+.4,y+.3,1.2,1,12,GOLD,'#b8892c','#d6a63c',6);box(x+.4,y+.2,1.2,.3,38,GOLD,'#b8892c','#d6a63c',6);const[a,b]=iso(x+1,y+.5);oval(a,b-46,6,6,'#d9462f');R(a-18,b-42,36,3,'#2f9c95')},
 pillar(x,y){box(x+.2,y+.2,.6,.6,52,'#e6cf98','#b89c64','#cdb178');for(const[z,c]of[[6,'#2f9c95'],[11,'#9b2d30'],[40,LAPIS],[45,GOLD]])box(x+.18,y+.18,.64,.64,3,c,c,c,z);box(x,y,1,1,6,'#2f9c95','#227a74','#27877f',52)},
 carpet(x,y,o){box(x,y,o[3],o[4],.5,'#9b2d30','#9b2d30','#9b2d30');box(x+.3,y+.3,o[3]-.6,o[4]-.6,.8,'#b23a34','#b23a34','#b23a34')},
 feast(x,y){box(x,y+.3,6,1.4,10,'#a5713d','#6b431d','#7a4e24');['#d9a05b','#7b2d5b','#c9622f',GOLD,'#e0b070','#6fa83a'].forEach((c,i)=>{const[a,b]=iso(x+i+.5,y+1);oval(a,b-13,6,3,'#e8dcc0');oval(a,b-15,4,3,c)})},
 pond(x,y,o){box(x,y,o[3],o[4],4,'#cdbf98','#9e9272','#b5a884');box(x+.35,y+.35,o[3]-.7,o[4]-.7,1,'#3aa6b8','#3aa6b8','#3aa6b8',4);for(let i=0;i<7;i++){const[a,b]=iso(x+1+i,y+.8+(i*7%3)*.6);oval(a,b-6,5,2.5,'#3f7a3a');R(a-2+Math.sin(t+i),b-10,4,4,i%2?'#f4a7c0':'#8fb8ff')}},
 palm(x,y){const[a,b]=iso(x+.5,y+.5);for(let i=0;i<8;i++)R(a-3+i*.3,b-6-i*6,6,6,i%2?'#8a6236':'#a0743f');const s=Math.sin(t*1.5+x)*2;for(const[dx,dy]of[[-18,6],[18,6],[-13,-8],[13,-8],[0,-13]]){g.strokeStyle='#3f8a3a';g.lineWidth=5;g.beginPath();g.moveTo(a+2,b-52);g.quadraticCurveTo(a+dx/2+s,b-60+dy/2,a+dx+s,b-52+dy);g.stroke()}},
 flower(x,y){box(x+.1,y+.1,.8,.8,3,'#5f7d3a','#4a6230','#556f35');for(let i=0;i<6;i++){const[a,b]=iso(x+.25+(i%3)*.25,y+.3+(i>2)*.35);R(a,b-9,1,6,'#3f7a3a');R(a-1,b-11,3,3,['#f25f5c','#ffd166','#8fb8ff'][i%3])}},
 statue(x,y){box(x+.1,y+.1,.8,.8,9,'#b8ab8a','#857a5f','#9d916f');box(x+.3,y+.3,.4,.4,22,'#4a4f5a','#2e323a','#3c404a',9);const[a,b]=iso(x+.5,y+.5);R(a-4,b-40,8,8,'#3c404a');R(a-4,b-44,2,5,'#3c404a');R(a+2,b-44,2,5,'#3c404a');R(a-4,b-30,8,2,GOLD)}
};
function actor(a,look,moving){
 const[x,y]=iso(a.px+.5,a.py+.5),f=moving?1+(Math.floor(t*8)%2):0,s=look.small?.75:1,bob=!moving&&Math.sin(t*2.5+a.px*3)>.6?1:0;
 oval(x,y,7,3,'#0004');g.save();g.translate(Math.round(x),Math.round(y));g.scale(a.flip?-s:s,s);g.drawImage(spr(look,f,a.back),-9,-29+bob);g.restore();
}
function walk(a,dt,speed){
 if(!a.p.length)return false;const[nx,ny]=a.p[0],dx=nx-a.px,dy=ny-a.py,d=Math.hypot(dx,dy),step=speed*dt;
 a.flip=(dx-dy)<0?1:0;a.back=(dx+dy)<0?1:0;
 if(d<=step){a.px=a.x=nx;a.py=a.y=ny;a.p.shift()}else{a.px+=dx/d*step;a.py+=dy/d*step}
 return true;
}
let near=null,nextEvent=25,storm=0,lastPhase=-1,room='';
const EVENTS=['Seorang pelayan menjatuhkan vas di koridor.','Pedagang membawa barang dari negeri jauh ke gerbang.','Utusan tiba membawa kabar dari provinsi selatan.','Seorang anak berlari melewati lorong istana.','Perahu kerajaan baru kembali berlayar.','Badai pasir mendekati kota!'];
const dust=Array.from({length:40},()=>[Math.random()*W,Math.random()*H,Math.random()]);
function update(dt){
 t+=dt;
 if(q('#isDlg').hidden){pass(dt*3);nextEvent-=dt;if(nextEvent<0){nextEvent=35+Math.random()*30;const i=Math.floor(Math.random()*EVENTS.length);msg(EVENTS[i]);if(i===5)storm=12}}
 storm=Math.max(0,storm-dt);
 const ph=phase(),moving=walk(me,dt,4.5);
 if(ph!==lastPhase){lastPhase=ph;NPC.forEach(n=>n.p=path(n.x,n.y,...n.at[ph]))}
 for(const n of NPC){
  n.moving=q('#isDlg').hidden&&walk(n,dt,2);n.bt-=dt;
  if(Math.hypot(n.px-me.px,n.py-me.py)<2.2){
   if(!n.moving){n.flip=(me.px-n.px)-(me.py-n.py)<0?1:0;n.back=0}
   if(n.bt<-12){n.bt=2.2;n.bub={guard:'Hormat!',servant:'*membungkuk*',gov:'Laporan, Yang Mulia',priest:'*mengangkat tangan*',family:'♥'}[n.role]||'Yang Mulia'}
  }else if(!n.moving&&n.bt<-20&&Math.random()<dt*.05){n.bt=2;n.bub={cook:'*memasak*',musician:'♪ ♫',gardener:'*menyiram*',guard:'*berjaga*',family:'...'}[n.role]||'*bekerja*'}
 }
 camx=(me.px-me.py)*TW/2-W/2;camy=(me.px+me.py)*TH/2-H/2;
 // apa yang bisa dilakukan di sini
 near=null;let best=1.9;
 for(const n of NPC){const d=Math.hypot(n.px-me.px,n.py-me.py);if(d<best){best=d;near={npc:n,label:'Bicara: '+n.name}}}
 for(const o of OBJ){if(!o[5])continue;const dx=Math.max(o[1]-me.px,0,me.px-(o[1]+o[3]-1)),dy=Math.max(o[2]-me.py,0,me.py-(o[2]+o[4]-1)),d=Math.hypot(dx,dy);
  if(d<=1.5&&(!near||d<=1)){near={act:o[5],label:ACT[o[5]].label()};break}}
 const b=q('#isAct');b.hidden=!near||!q('#isDlg').hidden;if(near&&b.textContent!==near.label)b.textContent=near.label;
 const r=roomAt(me.x,me.y);if(r&&r[0]!==room){room=r[0];q('#isRoom').textContent=room}
 hud();return moving;
}
function hud(){
 const h=String(Math.floor(S.min/60)).padStart(2,'0'),m=String(Math.floor(S.min%60/10)*10).padStart(2,'0');
 const c=`Hari ${S.day} · ${h}.${m} ${PH[phase()]} · ${SEASON[Math.floor((S.day-1)/3)%3]}`,s=`Tenaga ${Math.round(S.energi)} · Kenyang ${Math.round(S.kenyang)} · Wibawa ${S.wibawa}`;
 if(q('#isClock').textContent!==c)q('#isClock').textContent=c;if(q('#isStat').textContent!==s)q('#isStat').textContent=s;
}
const onScreen=(x,y)=>{const[a,b]=iso(x+.5,y+.5);return a>-80&&a<W+80&&b>-60&&b<H+90};
function render(moving){
 R(0,0,W,H,'#3b2b1a');
 for(let x=0;x<N;x++)for(let y=0;y<N;y++){if(!onScreen(x,y))continue;const r=roomAt(x,y),c=r?r[(x+y)%2?5:6]:'#c2a477';
  poly([iso(x,y),iso(x+1,y),iso(x+1,y+1),iso(x,y+1)],c);if(r&&r[0]==='Taman Teratai'&&(x*7+y*5)%6===0){const[a,b]=iso(x+.5,y+.5);R(a,b-2,1,3,'#a9c46a')}}
 const list=[];
 OBJ.forEach(o=>{const flat=o[0]==='carpet'||o[0]==='water';if(flat)DRAW[o[0]](o[1],o[2],o)});
 OBJ.forEach(o=>{if(o[0]!=='carpet'&&o[0]!=='water'&&onScreen(o[1],o[2]))list.push([o[1]+o[2]+(o[3]+o[4])/2-1,()=>DRAW[o[0]](o[1],o[2],o)])});
 wall.forEach(k=>{const[x,y]=k.split(',').map(Number);if(!onScreen(x,y))return;list.push([x+y,()=>{
  // dinding di depan Paroh dibuat rendah agar tidak menutupi
  const low=x+y>me.px+me.py&&Math.abs((x-y)-(me.px-me.py))<5,h=low?7:26;box(x,y,1,1,h,'#f0ddb0','#b9985f','#d0b074');if(!low){box(x,y,1,1,3,'#2f9c95','#227a74','#27877f',18);box(x,y,1,1,2,'#9b2d30','#7a2226','#8a272b',14)}}])});
 NPC.forEach(n=>{if(onScreen(Math.round(n.px),Math.round(n.py)))list.push([n.px+n.py+.1,()=>actor(n,n.look,n.moving)])});
 list.push([me.px+me.py+.15,()=>actor(me,OUTFITS[S.outfit][1],moving)]);
 list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 // penanda Paroh
 {const[a,b]=iso(me.px+.5,me.py+.5),u=b-38+Math.sin(t*4)*2;poly([[a-5,u-5],[a+5,u-5],[a,u+1]],'#ffd34d')}
 // cahaya sesuai jam, lampu di malam hari, debu dan badai
 const ph=phase(),tint=['#ffd9a01c','#00000000','#ff7a3a38','#0b163f8c'][ph];R(0,0,W,H,tint);
 if(ph>1){g.globalCompositeOperation='lighter';OBJ.forEach(o=>{if(o[0]!=='lamp')return;const[a,b]=iso(o[1]+.5,o[2]+.5),gr=g.createRadialGradient(a,b-24,2,a,b-24,70);gr.addColorStop(0,ph===3?'#ff9a3a66':'#ff9a3a2a');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(a-70,b-94,140,140)});g.globalCompositeOperation='source-over'}
 for(const d of dust){d[0]=(d[0]+(storm?260:6)*.016*(.5+d[2]))%W;d[1]=(d[1]+Math.sin(t+d[2]*9)*.15+H)%H;R(d[0],d[1],storm?9:1,1,storm?'#e8c98acc':'#fff2c066')}
 if(storm)R(0,0,W,H,'#c99a5a40');
 g.font='8px monospace';g.textAlign='center';
 NPC.forEach(n=>{if(n.bt>0){const[a,b]=iso(n.px+.5,n.py+.5),w=g.measureText(n.bub).width+8;R(a-w/2,b-43,w,11,'#fff6dd');R(a-1,b-32,3,3,'#fff6dd');g.fillStyle=INK;g.fillText(n.bub,a,b-35)}});
}
let raf,last=0,shown=false;
function frame(ts){if(!shown)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;render(update(dt));raf=requestAnimationFrame(frame)}
function show(){shown=true;root.style.display='';last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);msg('Ketuk lantai untuk berjalan. Dekati orang atau benda untuk berinteraksi.')}
function hide(){shown=false;cancelAnimationFrame(raf);root.style.display='none';S.x=me.x;S.y=me.y;save()}
function goTo(x,y){if(q('#isDlg').hidden)me.p=path(me.x,me.y,x,y)}
cv.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect(),sx=(e.clientX-b.left)*W/b.width+camx,sy=(e.clientY-b.top)*H/b.height+camy;
 goTo(Math.floor(sx/TW+sy/TH),Math.floor(sy/TH-sx/TW))});
const act=()=>{if(near&&q('#isDlg').hidden){near.npc?talk(near.npc):ACT[near.act].run();save();hud()}};
q('#isAct').onclick=act;
document.addEventListener('keydown',e=>{if(!shown)return;const d={ArrowUp:[-1,-1],ArrowDown:[1,1],ArrowLeft:[-1,1],ArrowRight:[1,-1]}[e.key];if(d){e.preventDefault();goTo(me.x+d[0]*2,me.y+d[1]*2)}if(e.key===' '){e.preventDefault();act()}});
q('#isAgenda').onclick=()=>dlg('Agenda hari ini',AGENDA.map(([k,n])=>(S.done[k]?'✔ ':'◻ ')+n).join('\n'));
q('#isDlg').style.whiteSpace='pre-line';
q('#isWait').onclick=()=>{pass(180);S.kenyang=clamp(S.kenyang-10);save();msg('Tiga jam berlalu.')};
q('#isExit').onclick=()=>{hide();window.GP.title()};
setInterval(()=>{if(shown){S.x=me.x;S.y=me.y;save()}},5000);
window.Istana={show,hide,_:{me,NPC,OBJ,ACT,get S(){return S},goTo,act,get near(){return near}}};
})();
