/* Istana isometrik (tahap 1). Semua gambar dibuat dengan kode. */
(()=>{
const W=426,H=240,TW=32,TH=16,KEY='greatpharaoh-istana-v1';
const app=document.getElementById('app');
const root=document.createElement('div');root.id='istana';root.style.display='none';
root.innerHTML=`<canvas width="${W*2}" height="${H*2}"></canvas>
<div class="is-top"><div class="is-chip" id="isClock"></div><div class="is-chip" id="isStat"></div><div class="is-chip" id="isRoom"></div></div>
<div class="is-btns"><button id="isState">Negeri</button><button id="isDecor">Hias</button><button id="isMap">Peta</button><button id="isBag">Tas</button><button id="isAgenda">Agenda</button><button id="isWait">Lewati waktu</button><button id="isExit">Judul</button></div>
<button id="isAct" class="px" hidden></button><div id="isMsg" hidden></div><div id="isDlg" class="px" hidden></div><div id="isShop" hidden></div>`;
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
css.textContent+=`#isShop{position:absolute;left:10px;right:10px;bottom:10px;display:flex;gap:8px;overflow-x:auto;background:#10203fee;border:2px solid #d9a441;border-radius:10px;padding:10px}
#isShop[hidden]{display:none}
#isShop button{flex:0 0 auto;font-size:18px;padding:12px 16px;border-radius:8px;border:2px solid #d9a441;background:#f6e4bd;color:#3b2412}#isShop button.on{background:#1f7a78;color:#fff}`;
document.head.appendChild(css);
const q=s=>root.querySelector(s),cv=q('canvas'),g=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;

/* ---------- peta ---------- */
let N=26,ROOMS=[['Kamar Paroh',0,0,7,7,'#c9a36b','#bd975f'],['Pemandian',9,0,16,7,'#9fc3c0','#90b6b4'],['Balkon Nil',18,0,25,7,'#d8c29a','#ceb78d'],
 ['Ruang Tahta',0,9,11,17,'#e0c48a','#d5b87c'],['Aula Makan',13,9,25,17,'#b98a5e','#ae8055'],['Taman Teratai',0,19,25,25,'#7f9e4e','#769447']];
const roomAt=(x,y)=>ROOMS.find(r=>x>=r[1]&&x<=r[3]&&y>=r[2]&&y<=r[4]);
const DOORS=new Set(['3,8','4,8','12,8','13,8','8,3','8,4','17,3','17,4','12,12','12,13','4,18','5,18','18,18','19,18','20,8','21,8']);
let wall=new Set();
for(let i=0;i<N;i++){wall.add(i+',8');wall.add(i+',18')}
for(let y=0;y<8;y++){wall.add('8,'+y);wall.add('17,'+y)}
for(let y=9;y<18;y++)wall.add('12,'+y);
DOORS.forEach(d=>wall.delete(d));
/* benda: [jenis,x,y,lebar,dalam,aktivitas] */
let OBJ=[['bed',1,1,3,2,'tidur'],['chest',6,1,1,1,'busana'],['table',1,5,1,1],['lamp',5,1,1,1],['curtain',7,6,1,1],
 ['tub',11,2,3,2,'mandi'],['jar',10,6,1,1],['jar',15,1,1,1],['table',15,6,1,1],['pot',9,1,1,1],
 ['water',18,0,8,2],['rail',18,2,8,1,'balkon'],['couch',23,5,2,1],['pot',18,6,1,1],
 ['throne',4,9,2,2,'sidang'],['pillar',1,11,1,1],['pillar',1,14,1,1],['pillar',9,11,1,1],['pillar',9,14,1,1],['lamp',2,9,1,1],['lamp',8,9,1,1],['carpet',4,11,2,6],
 ['feast',17,12,6,2,'makan'],['jar',24,9,1,1],['jar',24,16,1,1],['lamp',14,9,1,1],
 ['pond',9,21,8,3,'teratai'],['palm',2,20,1,1],['palm',6,24,1,1],['palm',20,20,1,1],['palm',23,23,1,1],['flower',4,22,1,1],['flower',18,24,1,1],['flower',22,21,1,1],['statue',1,24,1,1],['statue',24,19,1,1],['gate',11,25,3,1,'kota']];
let solid;
const buildSolid=()=>{solid=new Set(wall);OBJ.forEach(o=>{if(o[0]!=='carpet'&&o[0]!=='field')for(let x=0;x<o[3];x++)for(let y=0;y<o[4];y++)solid.add((o[1]+x)+','+(o[2]+y))})};
buildSolid();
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
let NPC=[
 ['Pengawal Bek','guard',{cloth:'#9b2d30',band:LINEN,spear:1,bald:1},[[2,12],[2,12],[2,16],[2,7]],['Gerbang aman, Yang Mulia.','Hamba berjaga sampai fajar.']],
 ['Pengawal Seti','guard',{cloth:'#9b2d30',band:GOLD,spear:1},[[8,12],[8,12],[8,16],[6,7]],['Hidup Paroh!','Latihan prajurit berjalan baik.']],
 ['Pelayan Ipi','servant',{cloth:LINEN,band:'#2f9c95'},[[4,4],[15,11],[21,15],[15,5]],['Air mandi Yang Mulia sudah hangat.','Ampun, tadi hamba hampir menjatuhkan vas.']],
 ['Dayang Merit','servant',{cloth:'#d9e7e4',dress:1,long:1},[[11,5],[10,5],[4,3],[14,6]],['Minyak teratai sudah siap.','Harumnya cocok untuk audiensi.']],
 ['Juru Masak Huya','cook',{cloth:'#c98a4b',bald:1},[[16,11],[23,11],[16,15],[23,16]],['Roti baru matang, Yang Mulia.','Malam ini ada ikan Nil dan kurma.']],
 ['Pemusik Nebet','musician',{cloth:'#7b4ea3',dress:1,long:1},[[10,24],[23,13],[23,13],[22,5]],['Mau hamba mainkan harpa?','Lagu ini tentang banjir Nil.']],
 ['Tukang Kebun Ani','gardener',{cloth:'#5f7d3a',band:'#a67c45',bald:1},[[5,21],[20,23],[7,22],[2,23]],['Teratai biru mekar pagi ini.','Hamba menemukan bunga yang langka!']],
 ['Wazir Ptahmose','gov',{cloth:LINEN,dress:1,hair:'#cfcac0'},[[7,12],[7,11],[20,11],[10,16]],['Laporan gudang sudah hamba catat.','Pedagang membawa barang dari negeri jauh.']],
 ['Imam Agung Hapu','priest',{cloth:'#d8b25a',dress:1,bald:1},[[3,12],[10,20],[3,12],[2,10]],['Ra memberkati hari Anda.','Festival Amun sudah dekat.']],
 ['Nefret','family',{cloth:LINEN,dress:1,long:1,band:GOLD,skin:'#e0ad85'},[[19,4],[20,11],[12,21],[20,4]],['Khaem rajin berlatih, Yang Mulia.','Hamba senang Anda menyempatkan waktu.','Di sisi Anda, hamba merasa tenang.']],
 ['Satiah','family',{cloth:'#b5523b',dress:1,long:1,hair:'#8a3b22',skin:'#e0ad85'},[[14,24],[19,11],[8,20],[21,4]],['Meryt mencari Anda sejak tadi.','Duduklah sebentar bersama kami.','Senyum Anda jarang terlihat akhir-akhir ini.']],
 ['Ilyra','family',{cloth:'#bfe3e8',dress:1,long:1,hair:'#d9d4c7',skin:'#eec3a0'},[[22,4],[22,11],[22,4],[24,5]],['Nil mengingatkan hamba pada rumah.','Gurun menyimpan banyak cerita.','Hamba percaya kepada Anda.']],
 ['Tiye','family',{cloth:'#2e7d5b',dress:1,long:1,hair:'#1f1730',skin:'#e0ad85'},[[6,4],[18,15],[17,22],[6,3]],['Senu tidur nyenyak semalam.','Terima kasih sudah menjenguk.','Anda ayah yang baik.']],
 ['Pangeran Khaem','family',{cloth:LINEN,band:GOLD,small:1},[[7,21],[17,15],[14,20],[5,5]],['Ayah, lihat ayunan pedangku!','Kapan aku boleh naik kereta?','Aku ingin seperti Ayah.']],
 ['Putri Meryt','family',{cloth:'#e88aa0',dress:1,small:1},[[13,20],[21,15],[16,20],[3,4]],['Ayah, rubahku lari lagi!','Aku petikkan bunga untuk Ayah.','Aku sayang Ayah.']]
].map(mk);

/* ---------- kota ---------- */
const CITY_ROOMS=[['Pelabuhan Nil',0,4,27,6,'#b58d5b','#a98251'],['Toko Roti',1,9,7,13,'#d6b274','#caa669'],['Bengkel Tembikar',1,15,7,20,'#bd8a62','#b17f59'],
 ['Pasar Besar',9,9,18,20,'#e3cb93','#d8bf86'],['Toko Perhiasan',20,9,26,13,'#b9b7c4','#adabb9'],['Bengkel Tenun',20,15,26,20,'#c9bfa0','#bdb294'],
 ['Pemukiman',0,22,27,27,'#c7a871','#bc9c66']];
const CITY_OBJ=[['water',0,0,28,4],['boat',12,4,3,1,'perahu'],['jar',3,5,1,1],['jar',4,5,1,1],['basket',8,5,1,1,'ikan'],['basket',21,5,1,1],['papyrus',1,4,1,1],['papyrus',26,4,1,1],['papyrus',24,4,1,1],
 ['oven',2,9,2,2],['stall',4,12,2,1,'roti','#c9622f'],
 ['jar',2,16,1,1],['jar',3,16,1,1],['jar',2,19,1,1],['stall',4,18,2,1,'tembikar','#8a5a2b'],
 ['stall',10,11,2,1,'buah','#3f8a3a'],['stall',15,11,2,1,'bunga','#b23a68'],['stall',10,15,2,1,'mainan','#2f6f8f'],['stall',15,15,2,1,'rempah','#9b2d30'],['well',13,18,2,2,'sumur'],
 ['stall',22,11,2,1,'permata','#1d4e89'],['lamp',21,9,1,1],
 ['loom',22,16,2,1],['loom',24,18,2,1],['stall',21,19,2,1,'kain','#7b4ea3'],
 ['house',1,23,3,3],['house',6,24,3,3],['house',18,24,3,3],['house',23,23,3,3],['palm',5,22,1,1],['palm',22,26,1,1],['palm',8,7,1,1],['palm',19,7,1,1],['lamp',9,9,1,1],['lamp',18,20,1,1],
 ['gate',12,27,3,1,'pulang']];
const L=(cloth,x)=>({cloth,...x});
const CITY_NPC=[
 ['Pembuat Roti Kemi','citizen',L('#e8dcc0',{bald:1}),[[4,11],[3,12],[5,13],[2,22]],['Gandum hari ini bagus, Yang Mulia.','Roti madu baru keluar dari tungku.']],
 ['Perajin Tembikar Dedi','citizen',L('#a5623c',{band:LINEN}),[[4,17],[3,17],[5,19],[7,23]],['Tanah liat dari tepi Nil paling kuat.','Kendi ini dibakar dua hari.']],
 ['Pedagang Buah Sela','citizen',L('#5f8f4a',{dress:1,long:1}),[[10,12],[11,12],[10,12],[19,23]],['Delima segar, baru tiba!','Harga naik kalau Nil surut.']],
 ['Penjual Rempah Hori','citizen',L('#9b4d30',{band:'#f2c14e'}),[[15,16],[16,16],[15,16],[22,22]],['Kemenyan dari negeri Punt, Yang Mulia.','Pedagang asing menawar terlalu rendah.']],
 ['Pengrajin Emas Nub','citizen',L('#2d3f6b',{bald:1}),[[22,12],[23,12],[22,10],[24,22]],['Lapis lazuli ini dari negeri jauh.','Gelang untuk orang tercinta?']],
 ['Penenun Tawi','citizen',L('#c8a2c8',{dress:1,long:1}),[[22,17],[23,17],[21,18],[21,23]],['Linen halus butuh kesabaran.','Jubah upacara sedang kami tenun.']],
 ['Nelayan Pabu','citizen',L('#4a7f8f',{bald:1}),[[9,5],[7,6],[10,6],[5,24]],['Ikan banyak di dekat papirus.','Perahu siap kalau Yang Mulia ingin berlayar.']],
 ['Ibu Rumah Henut','walker',L('#c96f5a',{dress:1,long:1}),[[12,12],[13,16],[12,17],[4,26]],['Anak-anak hamba berlarian entah ke mana.','Semoga panen tahun ini baik.']],
 ['Petani Sabu','walker',L('#8a7a4a',{band:'#a67c45'}),[[16,13],[14,9],[11,20],[10,25]],['Saluran air di ladang perlu digali.','Hamba menjual jelai hari ini.']],
 ['Pengawal Kota','guard',L('#9b2d30',{spear:1,band:LINEN}),[[11,25],[14,13],[17,22],[15,26]],['Pasar aman, Yang Mulia.','Ada pedagang baru di pelabuhan.']],
 ['Anak Pasar Tut','kid',L('#f4ecd8',{small:1,bald:1}),[[13,13],[9,19],[17,9],[3,26]],['Kejar aku kalau bisa!','Itu Paroh! Benar-benar Paroh!']],
 ['Anak Pasar Nani','kid',L('#e88aa0',{small:1,dress:1}),[[14,14],[18,18],[9,9],[24,26]],['Kucingku lari ke pasar!','Mainan kayu itu bagus sekali.']]
].map(mk);
const beast=(kind,x,y)=>({kind,x,y,px:x,py:y,p:[],flip:0,w:1+Math.random()*4});
const CITY_BEASTS=[beast('ibis',7,6),beast('ibis',18,6),beast('donkey',8,8),beast('donkey',19,21),beast('goat',6,21),beast('goat',7,21),beast('goat',17,21),beast('cat',12,10),beast('cat',20,14)];
const season=()=>Math.floor((S.day-1)/3)%3;
const TEMPLE_ROOMS=[['Ruang Suci',7,0,16,5,'#8d8478','#837a6f'],['Balairung Tiang',4,6,19,13,'#d9c091','#cfb586'],['Pelataran Suci',3,14,20,20,'#e8d6a8','#ddca9b']];
const TEMPLE_OBJ=[['god',11,0,2,2,'sembah'],['god',8,1,1,1,'isis'],['god',15,1,1,1,'osiris'],['offer',11,4,2,1,'sesaji'],['incense',9,4,1,1],['incense',14,4,1,1],
 ...[6,9,14,17].flatMap(x=>[['pillar',x,7,1,1],['pillar',x,11,1,1]]),['lamp',7,5,1,1],['lamp',16,5,1,1],
 ['pond',5,16,4,3,'sucikan'],['offer',15,17,2,1,'sesaji'],['obelisk',8,20,1,1,'ra'],['obelisk',15,20,1,1,'horus'],['pylon',3,21,7,2],['pylon',14,21,7,2],['palm',2,15,1,1],['palm',21,15,1,1],['gate',10,23,4,1,'pulang']];
const TEMPLE_NPC=[
 ['Imam Kuil Hori','priest',L('#f4ecd8',{bald:1}),[[10,5],[7,9],[13,17],[9,5]],['Dupa pagi sudah dinyalakan.','Amun mendengar doa yang tulus.']],
 ['Imam Kuil Paser','priest',L('#d8b25a',{bald:1}),[[13,5],[16,9],[10,17],[14,5]],['Kami membaca gulungan suci setiap fajar.','Osiris menjaga mereka yang telah pergi.']],
 ['Pendeta Wanita Tuya','priest',L('#f4ecd8',{dress:1,long:1,band:'#2f9c95'}),[[8,3],[12,15],[11,16],[7,3]],['Isis melindungi para ibu dan anak.','Nyanyian suci dimulai saat matahari naik.']],
 ['Penjaga Kuil Minmose','guard',L('#1d4e89',{spear:1,band:'#f2c14e'}),[[10,24],[10,19],[13,22],[11,22]],['Silakan masuk, Yang Mulia.']],
 ['Pemusik Kuil Baki','citizen',L('#7b4ea3',{dress:1,long:1}),[[14,15],[12,9],[14,16],[18,12]],['Sistrum ini untuk festival Amun.']],
 ['Pelayan Kuil Ahmose','citizen',L('#c9a05a',{bald:1}),[[6,19],[17,12],[17,18],[5,12]],['Kolam suci baru dibersihkan.','Persembahan roti sudah disusun.']]
].map(mk);
const FARM_ROOMS=[['Tepi Nil',0,4,27,5,'#8f7a4a','#857044'],['Ladang Gandum',2,8,11,13,'#8a6236','#805a30'],['Ladang Jelai',15,8,24,13,'#8a6236','#805a30'],
 ['Ladang Rami',2,17,11,22,'#8a6236','#805a30'],['Kebun Sayur',15,17,24,22,'#8a6236','#805a30'],['Padang Gembala',0,24,27,27,'#8ea355','#84994c']];
const FARM_OBJ=[['water',0,0,28,4],['canal',13,4,1,19,'saluran'],['field',2,8,10,6,'gandum'],['field',15,8,10,6,'jelai'],['field',2,17,10,6,'rami'],['field',15,17,10,6,'sayur'],
 ['datepalm',1,6,1,1,'kurma'],['datepalm',5,6,1,1,'kurma'],['datepalm',22,6,1,1,'kurma'],['datepalm',26,6,1,1,'kurma'],['papyrus',8,4,1,1],['papyrus',19,4,1,1],['house',24,24,3,3],['basket',20,15,1,1],['basket',7,15,1,1],['well',18,24,2,2,'sumur'],['gate',11,27,4,1,'pulang']];
const FARM_NPC=[
 ['Petani Heqa','walker',L('#e8dcc0',{band:'#a67c45'}),[[5,10],[8,11],[4,9],[22,23]],['Tanah hitam ini anugerah Nil.','Gandum butuh air tepat waktu.']],
 ['Petani Ta','walker',L('#c9a05a',{bald:1}),[[20,10],[17,11],[21,9],[23,23]],['Jelai ini untuk roti dan bir.','Burung-burung suka mencuri bulir.']],
 ['Petani Mery','walker',L('#d9e7e4',{dress:1,long:1}),[[6,19],[9,20],[5,21],[25,23]],['Rami akan jadi linen istana.']],
 ['Petani Kha','walker',L('#8a7a4a',{band:'#f4ecd8'}),[[19,19],[22,20],[17,21],[21,25]],['Bawang dan mentimun tumbuh baik.']],
 ['Pengawas Saluran','citizen',L('#4a7f8f',{bald:1}),[[14,15],[12,7],[14,23],[22,26]],['Kalau saluran tersumbat, ladang mati.']],
 ['Gembala Intef','citizen',L('#a5623c',{band:'#f4ecd8'}),[[7,25],[12,25],[9,26],[23,26]],['Sapi-sapi gemuk musim ini.']]
].map(mk);
const FARM_BEASTS=[beast('ibis',6,6),beast('ibis',12,7),beast('ibis',20,6),beast('cow',4,25),beast('cow',7,26),beast('cow',15,25),beast('goat',9,25),beast('goat',11,26),beast('donkey',20,15),beast('donkey',6,15)];
const DRILL_ROOMS=[['Lapangan Latihan',2,8,17,19,'#d3ad72','#c8a268'],['Lapangan Panah',19,4,25,19,'#b9a06a','#ae955f'],['Istal Kereta',2,2,12,6,'#a9845a','#9e794f'],['Jalur Kereta',0,21,27,26,'#dcc08a','#d2b680']];
const DRILL_OBJ=[['stable',3,2,4,2],['stable',8,2,4,2],['chariot',5,5,2,1,'kereta'],['chariot',10,5,2,1,'kereta'],['target',20,5,1,1,'panah'],['target',22,5,1,1,'panah'],['target',24,5,1,1,'panah'],
 ['rack',2,9,2,1],['rack',2,16,2,1],['dais',9,8,3,2,'latihan'],['flag',2,19,1,1],['flag',17,8,1,1],['flag',17,19,1,1],['palm',0,7,1,1],['palm',27,3,1,1],['jar',15,3,1,1],['gate',13,27,3,1,'pulang']];
const soldier=(n,a)=>[n,'soldier',L('#9b2d30',{bald:1,band:n.length%2?'#f4ecd8':'#f2c14e'}),a,['Siap menjaga Kemet!','Kami berlatih sejak fajar.','Perintahkan saja, Yang Mulia.']];
const DRILL_NPC=[
 ['Jenderal Horemkar','gov',L('#7a5a2a',{band:'#f2c14e',belt:'#9b2d30'}),[[8,9],[13,8],[8,9],[4,5]],['Pasukan kita makin tangguh.','Kereta adalah kekuatan Mesir.','Kehadiran Anda membakar semangat mereka.']],
 ...[[5,11],[8,11],[11,11],[14,11],[5,15],[8,15],[11,15],[14,15]].map(([x,y],i)=>soldier('Prajurit '+['Amu','Baka','Djed','Heru','Kamose','Meni','Nakht','Sobek'][i],[[x,y],[x,y],[x+1,y],[4+i*2,7]])),
 soldier('Pemanah Rahotep',[[20,12],[20,12],[22,12],[21,18]]),soldier('Pemanah Ineni',[[23,12],[23,12],[24,12],[23,18]])
].map(mk);
const FAM_ROOMS=[['Kamar Permaisuri',0,0,9,8,'#d8a9a0','#cd9e95'],['Kamar Anak',13,0,22,8,'#a9c3d6','#9eb8cb'],['Halaman Keluarga',0,10,22,22,'#cdb98a','#c2ae7f']];
const FAM_OBJ=[['bed',1,1,3,2,'rehat'],['table',7,1,1,1],['couch',1,6,2,1],['lamp',5,1,1,1],['curtain',8,4,1,1],['chest',8,7,1,1],
 ['bed',14,1,3,2],['bed',19,1,3,2],['toys',17,5,1,1,'mainan_anak'],['lamp',13,7,1,1],['pond',8,14,5,3,'teratai'],['feast',4,19,6,2,'keluarga'],['couch',15,19,2,1],
 ['palm',1,11,1,1],['palm',20,12,1,1],['flower',3,15,1,1],['flower',18,16,1,1],['flower',16,11,1,1],['gate',10,23,3,1,'pulang']];
const FAM_WALL=new Set();for(let x=0;x<23;x++)if(![4,5,17,18].includes(x))FAM_WALL.add(x+',9');for(let y=0;y<9;y++)if(y!==4&&y!==5)FAM_WALL.add('11,'+y);
const queen=()=>{const st=window.GP.load();return st&&st.done&&st.queen<4?['Nefret','Satiah','Ilyra','Tiye'][st.queen]:null};
function familyNpc(){const Q=queen(),spot={Nefret:[[3,13],[5,21]],Satiah:[[18,13],[9,18]],Ilyra:[[6,16],[12,18]],Tiye:[[15,15],[14,21]]},kids=[['Pangeran Khaem',[13,12]],['Putri Meryt',[7,12]]];
 const of=n=>NPC0.find(a=>a.name===n),list=[];
 for(const n of Object.keys(spot)){const b=of(n),q=n===Q;list.push(mk([n,'family',q?{...b.look,crownQ:1,band:'#f2c14e'}:b.look,q?[[4,4],[11,13],[5,4],[3,4]]:[spot[n][0],spot[n][1],spot[n][0],spot[n][1]],q?['Sebagai permaisuri, hamba menanti Anda.','Istana tenang hari ini.','Kita menjaga Mesir bersama.']:b.say]))}
 kids.forEach(([n,a],i)=>{const b=of(n);list.push(mk([n,'kid',b.look,[a,[a[0],a[1]+6],a,[15+i*5,4]],b.say]))});
 negeri.selirBaru().forEach(n=>list.push(selirNpc(n,1)));return list}
const NPC0=NPC;
/* selir yang diangkat lewat menu Harem ikut tinggal di istana */
const SELIR_BARU={Neferu:[[[6,11],[9,24],[21,16],[2,5]],['Hamba sudah menata sesaji pagi.','Terima kasih telah mempercayai hamba.','Di sisi Anda hamba tidak lagi takut.']],
 Sitre:[[[15,15],[20,10],[11,20],[22,4]],['Mau hamba tuangkan minuman?','Para pedagang menitip salam.','Istana terasa seperti rumah sekarang.']],
 Selene:[[[22,4],[22,11],[20,4],[23,4]],['Semalam bintangnya terang sekali.','Angin utara berbau laut.','Hamba mulai mencintai negeri ini.']],
 Kiya:[[[14,24],[8,20],[11,20],[21,4]],['Kuda-kuda sudah hamba periksa.','Terlalu lama duduk membuat hamba gelisah.','Panggil hamba bila perbatasan terancam.']],
 Iset:[[[19,4],[12,7],[20,11],[20,4]],['Gudang timur sudah hamba hitung.','Angka tidak pernah berbohong.','Anda tampak lelah, Yang Mulia.']],
 Amani:[[[14,15],[13,24],[9,24],[6,4]],['Di selatan, mentari lebih ramah.','Rakyat menitipkan salam.','Duduklah, hamba akan bernyanyi.']],
 Lian:[[[6,11],[19,11],[21,16],[6,3]],['Teh sudah hangat, Yang Mulia.','Pola tenun baru ini untuk Anda.','Bunga di sini harum sekali.']]};
const selirNpc=(n,keluarga)=>{const[at,say]=SELIR_BARU[n];return mk([n,'family',{dress:1},keluarga?DI_PAVILIUN[n]:at,say])};
const DI_PAVILIUN={Neferu:[[2,19],[9,12],[2,19],[6,4]],Sitre:[[20,19],[12,21],[20,19],[7,4]],Selene:[[2,13],[6,12],[2,13],[2,4]],Kiya:[[20,13],[16,12],[20,13],[20,4]],Iset:[[6,21],[3,17],[6,21],[7,3]],Amani:[[15,20],[18,17],[15,20],[16,4]],Lian:[[11,12],[11,18],[11,12],[15,4]]};
const MAPS={latihan:{N:28,ROOMS:DRILL_ROOMS,OBJ:DRILL_OBJ,wall:new Set(),NPC:DRILL_NPC,beasts:[beast('horse',7,5),beast('horse',12,5),beast('horse',4,23)],base:'#c6a36c'},
 keluarga:{N:24,ROOMS:FAM_ROOMS,OBJ:FAM_OBJ,wall:FAM_WALL,NPC:[],beasts:[beast('cat',12,12),beast('fennec',9,17),beast('cheetah',16,20)],base:'#c2a477'},kuil:{N:24,ROOMS:TEMPLE_ROOMS,OBJ:TEMPLE_OBJ,wall:new Set(),NPC:TEMPLE_NPC,beasts:[beast('ibis',8,15),beast('cat',6,13),beast('cat',17,14)],base:'#c2a477'},
 ladang:{N:28,ROOMS:FARM_ROOMS,OBJ:FARM_OBJ,wall:new Set(),NPC:FARM_NPC,beasts:FARM_BEASTS,base:'#b39a62'},istana:{N:26,ROOMS,OBJ,wall,NPC,beasts:[beast('cat',21,14),beast('cheetah',6,13),beast('fennec',15,20),beast('falcon',5,11)],base:'#c2a477'},
 kota:{N:28,ROOMS:CITY_ROOMS,OBJ:CITY_OBJ,wall:new Set(),NPC:CITY_NPC,beasts:CITY_BEASTS,base:'#cdaa72'}};
let beasts=MAPS.istana.beasts,base='#c2a477';
function mk([name,role,look,at,say]){return{name,role,look,at,say,x:at[0][0],y:at[0][1],px:at[0][0],py:at[0][1],p:[],flip:0,back:0,bub:'',bt:0,w:Math.random()*3}}
function useMap(id){if(id==='keluarga')MAPS.keluarga.NPC=familyNpc();const m=MAPS[id];({N,ROOMS,OBJ,wall,NPC,beasts,base}=m);buildSolid();S.map=id;room='';lastPhase=-1;near=null;
 const ph=phase();NPC.forEach(n=>{[n.x,n.y]=n.at[ph];n.px=n.x;n.py=n.y;n.p=[];n.bt=0})}
function travel(id){if(id===S.map)return msg('Anda sudah berada di sana.');useMap(id);
 const[x,y]={istana:[12,23],kota:[13,26],kuil:[11,22],ladang:[12,26],latihan:[14,26],keluarga:[11,22]}[id];if(!['kota','ladang','latihan'].includes(id))me.ride=0;decorOff();me.x=me.px=x;me.y=me.py=y;me.p=[];pass(20);save();
 if(id==='kota'){mark('kota');msg('Gerbang dibuka. Warga menunduk memberi jalan.')}
 else if(id==='kuil')msg(S.day%3?'Anda memasuki kompleks kuil yang hening.':'Hari festival! Kuil penuh nyanyian dan kelopak bunga.')
 else if(id==='ladang')msg(['Akhet: Nil meluap dan menggenangi ladang.','Peret: air surut, tunas hijau tumbuh.','Shemu: ladang menguning, waktunya panen.'][season()])
 else if(id==='latihan')msg('Prajurit memukul perisai menyambut Paroh.')
 else if(id==='keluarga')msg(queen()?'Permaisuri '+queen()+' menanti di paviliun.':'Kamar permaisuri masih kosong. Pilih permaisuri di cerita utama.')
 else msg('Anda kembali ke istana.')}

/* ---------- keadaan ---------- */
const fresh=()=>({min:6*60,day:1,x:4,y:4,outfit:0,energi:80,kenyang:40,wibawa:50,done:{},aff:{},talk:{},bunga:0,map:'istana',deben:50,gandum:50,rakyat:50,tentara:50,items:{},restu:50,decor:[]});
let S=fresh();try{S={...S,...JSON.parse(localStorage.getItem(KEY))}}catch(e){}
const LINK={deben:'Emas',gandum:'Gandum',rakyat:'Rakyat',tentara:'Tentara',restu:'Dewa',wibawa:'Istana'},own={};
for(const[k,stat]of Object.entries(LINK)){own[k]=S[k];Object.defineProperty(S,k,{enumerable:true,
 get(){const st=window.GP.load();return st?st.v[stat]:own[k]},
 set(v){v=Math.max(0,Math.min(100,v));const st=window.GP.load();if(!st){own[k]=v;return}st.v[stat]=v;try{localStorage.setItem('greatpharaoh-v2',JSON.stringify(st))}catch(e){}}})}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const me={x:S.x,y:S.y,px:S.x,py:S.y,p:[],flip:0,back:0};
const AGENDA=[['bangun','Bangun pagi (ranjang)'],['mandi','Mandi (pemandian)'],['busana','Berpakaian (peti)'],['makan','Santap bersama (aula)'],['sidang','Sidang (singgasana)'],['teratai','Ke taman teratai'],['keluarga','Bicara dengan keluarga'],['balkon','Memandang Nil (balkon)'],['kota','Tinjau pasar kota']];
const phase=()=>{const h=S.min/60;return h<5||h>=20?3:h<11?0:h<16?1:2};
const PH=['Pagi','Siang','Sore','Malam'],SEASON=['Akhet (banjir)','Peret (tanam)','Shemu (panen)'];
const clamp=v=>Math.max(0,Math.min(100,v));
let msgT;function msg(t){const m=q('#isMsg');m.textContent=t;m.hidden=false;clearTimeout(msgT);msgT=setTimeout(()=>m.hidden=true,3200)}
function dlg(title,text,opts){
 const d=q('#isDlg');d.innerHTML='<h3></h3><div></div>';d.children[0].textContent=title;d.children[1].textContent=text;
 (opts||[['Tutup']]).forEach(([t,fn])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{d.hidden=true;fn&&fn();save();hud()};d.appendChild(b)});
 d.hidden=false;me.p=[];
}
function mark(k){if(!S.done[k]){S.done[k]=1;const left=AGENDA.filter(a=>!S.done[a[0]]).length;if(!left){S.wibawa=clamp(S.wibawa+10);msg('Semua agenda hari ini selesai. Istana +10')}}}
function pass(m){S.min+=m;while(S.min>=1440){S.min-=1440;S.day++;S.done={};S.talk={};negeri&&negeri.hariBaru()}}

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
   setTimeout(()=>dlg('Aduan',c[0],c[1].map(([t,d,a])=>[t,()=>{pass(60);S.wibawa=clamp(S.wibawa+d);S.energi=clamp(S.energi-10);mark('sidang');msg(a+' Istana '+(d>0?'+':'')+d)}])))}],
  ['Mainkan cerita utama',()=>{hide();const o=load();start(o&&!o.done?o:fresh_story())}],['Nanti saja']])}},
 balkon:{label:()=>'Pandangi Sungai Nil',run(){pass(30);S.energi=clamp(S.energi+8);mark('balkon');msg(['Kabut pagi melayang di atas Nil.','Perahu pedagang melintas pelan.','Matahari terbenam mewarnai sungai keemasan.','Bintang memantul di air yang tenang.'][phase()])}},
 teratai:{label:()=>'Petik teratai',run(){pass(20);S.bunga++;mark('teratai');msg('Setangkai teratai biru. Bisa diberikan kepada keluarga ('+S.bunga+').')}}};
Object.assign(ACT,{
 kota:{label:()=>'Keluar ke kota',run:()=>travel('kota')},
 pulang:{label:()=>'Masuk istana',run:()=>travel('istana')},
 perahu:{label:()=>'Berlayar di Nil',run(){if(phase()===3)return msg('Terlalu gelap untuk berlayar.');pass(90);S.energi=clamp(S.energi+10);S.wibawa=clamp(S.wibawa+2);msg('Layar terkembang. Ladang, kuil, dan burung air lewat perlahan. Istana +2')}},
 ikan:{label:()=>'Lihat tangkapan nelayan',run(){pass(15);msg(['Keranjang penuh ikan nila.','Nelayan memilah lele dan belanak.','Tangkapan hari ini sedikit.'][S.day%3])}},
 sumur:{label:()=>'Minum dari sumur',run(){pass(10);S.energi=clamp(S.energi+5);msg('Air sejuk. Warga berbagi cerita di tepi sumur.')}},
 roti:shop('Kedai roti',[['Roti madu',5]]),tembikar:shop('Kios tembikar',[['Kendi lukis',12]]),buah:shop('Kios buah',[['Delima',4],['Kurma',3]]),
 bunga:shop('Kios bunga',[['Rangkaian lili',8]]),mainan:shop('Kios mainan',[['Kuda kayu',10],['Boneka linen',9]]),rempah:shop('Kios rempah',[['Minyak wangi',20]]),
 permata:shop('Toko perhiasan',[['Gelang lapis',45],['Kalung emas',70]]),kain:shop('Kios kain',[['Selendang linen',25]])});
const bless=(n,t)=>{S.restu=clamp(S.restu+n);msg(t+' Dewa +'+n)};
const once=(k,fn)=>{if(S.talk[k])return msg('Sudah dilakukan hari ini. Kembali besok.');S.talk[k]=1;fn()};
const god=(k,label,t)=>({label:()=>label,run:()=>once(k,()=>{pass(20);bless(3,t)})});
Object.assign(ACT,{
 sembah:god('amun','Berdoa di hadapan Amun','Anda menunduk di ruang suci Amun.'),isis:god('isis','Berdoa kepada Isis','Anda memohon perlindungan Isis bagi keluarga.'),
 osiris:god('osiris','Berdoa kepada Osiris','Anda mengenang ayahanda di hadapan Osiris.'),ra:god('ra','Hormati obelisk Ra','Cahaya Ra memantul dari puncak obelisk.'),horus:god('horus','Hormati obelisk Horus','Elang Horus, pelindung takhta.'),
 sucikan:{label:()=>'Menyucikan diri',run:()=>once('suci',()=>{pass(20);S.energi=clamp(S.energi+10);bless(2,'Air kolam suci menyejukkan.')})},
 sesaji:{label:()=>'Beri persembahan',run(){const give=(n,pay)=>{pay();pass(30);const f=S.day%3?n:n*2;S.wibawa=clamp(S.wibawa+2);bless(f,(S.day%3?'Para imam mengangkat persembahan.':'Persembahan festival disambut meriah!'))};
  dlg('Meja persembahan','Persediaan Anda: '+S.deben+' emas.',[['Dupa · 5 emas',()=>S.deben<5?msg('Emas tidak cukup.'):give(4,()=>S.deben-=5)],['Persembahan besar · 30 emas',()=>S.deben<30?msg('Emas tidak cukup.'):give(12,()=>S.deben-=30)],
   ...Object.keys(S.items).map(k=>['Persembahkan '+k.toLowerCase(),()=>give(5,()=>{if(!--S.items[k])delete S.items[k]})]),['Nanti saja']])}},
 kurma:{label:()=>'Petik kurma',run:()=>once('kurma',()=>{pass(20);S.items.Kurma=(S.items.Kurma||0)+1;msg('Setandan kurma masuk ke tas.')})},
 saluran:{label:()=>'Periksa saluran air',run(){if(S.talk.saluran)return msg('Saluran sudah diperbaiki hari ini.');dlg('Saluran irigasi','Lumpur mulai menyumbat alirannya.',[['Perintahkan pengerukan · 10 emas',()=>{if(S.deben<10)return msg('Emas tidak cukup.');S.deben-=10;S.talk.saluran=1;pass(60);S.wibawa=clamp(S.wibawa+3);msg('Air mengalir lancar. Panen hari ini lebih besar. Istana +3, Tentara +2')}],['Biarkan dulu']])}}});
for(const[k,n]of[['gandum','gandum'],['jelai','jelai'],['rami','rami'],['sayur','sayur']])ACT[k]={
 label:()=>['Lihat ladang tergenang','Ikut menabur benih '+n,'Panen '+n][season()],
 run(){if(season()===0)return msg('Banjir membawa lumpur subur. Belum bisa ditanami.');once(k+season(),()=>{pass(60);S.energi=clamp(S.energi-10);
  if(season()===1){S.wibawa=clamp(S.wibawa+2);msg('Petani bersorak melihat Paroh menabur benih. Istana +2')}else{const d=S.talk.saluran?30:20;S.gandum+=d/2;S.wibawa=clamp(S.wibawa+1);msg('Panen '+n+' masuk lumbung. Gandum +'+d/2+', Istana +1')}})}};
Object.assign(ACT,{
 latihan:{label:()=>'Saksikan latihan',run(){if(phase()===3)return msg('Prajurit sedang beristirahat.');once('latih',()=>{pass(60);S.wibawa=clamp(S.wibawa+3);S.tentara+=2;msg('Barisan bergerak serempak. Semangat pasukan naik. Istana +3')})}},
 panah:{label:()=>'Memanah',run(){pass(10);S.energi=clamp(S.energi-3);arrows.push({x:me.px,y:me.py,t:0,tx:21+Math.floor(Math.random()*3)*1,ty:5});const r=Math.random();msg(r<.2?'Tepat di tengah! Pasukan bersorak.':r<.7?'Anak panah mengenai sasaran.':'Meleset tipis. Coba lagi.')}},
 kereta:{label:()=>me.ride?'Turun dari kereta':'Naik kereta perang',run(){me.ride=me.ride?0:1;msg(me.ride?'Kuda meringkik. Ketuk tanah untuk melaju.':'Anda turun dari kereta.')}},
 rehat:{label:()=>'Beristirahat',run(){pass(120);S.energi=clamp(S.energi+25);msg(queen()?'Permaisuri '+queen()+' menyiapkan minuman hangat.':'Kamar ini terasa sunyi tanpa permaisuri.')}},
 mainan_anak:{label:()=>'Bermain dengan anak-anak',run:()=>once('main',()=>{pass(45);S.energi=clamp(S.energi-8);['Pangeran Khaem','Putri Meryt'].forEach(n=>S.aff[n]=clamp((S.aff[n]||0)+8));mark('keluarga');msg('Tawa anak-anak memenuhi ruangan. Kedekatan Khaem dan Meryt +8')})},
 keluarga:{label:()=>'Santap bersama keluarga',run:()=>once('jamuan',()=>{pass(60);S.kenyang=clamp(S.kenyang+40);S.wibawa=clamp(S.wibawa+2);mark('makan');mark('keluarga');msg('Keluarga kerajaan berkumpul di satu meja. Istana +2')})}});
/* ---------- dekorasi (istana) ---------- */
const CATALOG=[['couch','Sofa',25,2,1],['chair','Kursi',10,1,1],['table','Meja',15,1,1],['carpet','Karpet',20,3,2],['god','Patung emas',50,1,1],['statue','Patung Anubis',40,1,1],['pot','Tanaman',8,1,1],['flower','Bunga',10,1,1],['lamp','Pelita',12,1,1],['jar','Guci',8,1,1],['chest','Peti',15,1,1],['offer','Meja hidangan',18,2,1],['incense','Dupa',9,1,1],['lukisan','Lukisan Nil (dinding)',15,1,1],['panji','Panji (dinding)',12,1,1],['mata','Mata Horus (dinding)',20,1,1],['obor','Obor (dinding)',8,1,1]];
const HANG=['lukisan','panji','mata','obor'],hung=(x,y)=>S.map==='istana'&&S.decor.find(d=>HANG.includes(d.t)&&d.x===x&&d.y===y);
function wallAt(x,y){return[[0,0],[1,1],[1,0],[0,1],[2,2],[2,1],[1,2]].map(([a,b])=>[x+a,y+b]).find(([a,b])=>wall.has(a+','+b))}
function hang(d,x,y){const along=wall.has((x+1)+','+y),A=along?iso(x,y+1):iso(x+1,y+1),B=along?iso(x+1,y+1):iso(x+1,y);
 const at=(u,h)=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-h],quad=(u,v,h,i,c)=>poly([at(u,h),at(v,h),at(v,i),at(u,i)],c);
 if(d.t==='lukisan'){quad(.08,.92,4,19,GOLD);quad(.16,.84,6,17,'#e9d29a');quad(.16,.84,6,10,'#2f7fa8');quad(.42,.58,11,15,'#b23a34')}
 else if(d.t==='panji'){quad(.25,.75,3,22,'#9b2d30');quad(.25,.75,19,22,GOLD);quad(.4,.6,8,15,GOLD)}
 else if(d.t==='mata'){quad(.12,.88,5,18,LAPIS);quad(.24,.76,10,14,'#f4ecd8');quad(.43,.57,10,14,INK);quad(.2,.8,15,16,GOLD);quad(.5,.62,6,10,GOLD)}
 else{quad(.44,.56,4,15,'#6b431d');const[a,b]=at(.5,18);oval(a,b,3,4+Math.sin(t*9+x)*1,'#ff9a2e');oval(a,b+1,1,2,'#ffe07a')}}
const BASE_OBJ=MAPS.istana.OBJ;
const asObj=d=>{const c=CATALOG.find(c=>c[0]===d.t),o=[d.t,d.x,d.y,d.r?c[4]:c[3],d.r?c[3]:c[4]];o.decor=d;return o};
function applyDecor(){MAPS.istana.OBJ=[...BASE_OBJ,...S.decor.filter(d=>!HANG.includes(d.t)).map(asObj)];if(S.map==='istana'){OBJ=MAPS.istana.OBJ;buildSolid()}}
let deco=null; // {pick,r}
function reachableAll(){const seen=new Set([me.x+','+me.y]),que=[[me.x,me.y]];while(que.length){const[x,y]=que.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+dx)+','+(y+dy);if(free(x+dx,y+dy)&&!seen.has(k)){seen.add(k);que.push([x+dx,y+dy])}}}
 for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(free(x,y)&&!seen.has(x+','+y))return false;return true}
function place(x,y){
 if(HANG.includes(deco.pick)||(deco.pick==='hapus'&&!S.decor.some(d=>{const o=asObj(d);return x>=o[1]&&x<o[1]+o[3]&&y>=o[2]&&y<o[2]+o[4]}))){const w=wallAt(x,y);if(w)[x,y]=w}
 if(HANG.includes(deco.pick)){const c=CATALOG.find(c=>c[0]===deco.pick);if(!wall.has(x+','+y))return msg('Ketuk dinding untuk menggantungnya.');if(hung(x,y))return msg('Dinding itu sudah berhias.');if(S.deben<c[2])return msg('Emas tidak cukup.');S.decor.push({t:c[0],x,y,r:0});S.deben-=c[2];save();return msg(c[1]+' dipasang. -'+c[2]+' emas')}
 if(deco.pick==='hapus'){const i=S.decor.findIndex(d=>{const o=asObj(d);return x>=o[1]&&x<o[1]+o[3]&&y>=o[2]&&y<o[2]+o[4]});if(i<0)return msg('Tidak ada dekorasimu di situ.');
  const c=CATALOG.find(c=>c[0]===S.decor[i].t);S.decor.splice(i,1);S.deben+=c[2];applyDecor();save();return msg(c[1]+' disimpan kembali. +'+c[2]+' emas')}
 const c=CATALOG.find(c=>c[0]===deco.pick);if(!c)return msg('Pilih benda dulu.');if(S.deben<c[2])return msg('Emas tidak cukup.');
 const d={t:c[0],x,y,r:deco.r},o=asObj(d),cells=[];for(let i=0;i<o[3];i++)for(let j=0;j<o[4];j++)cells.push([x+i,y+j]);
 const busy=(a,b)=>!free(a,b)||DOORS.has(a+','+b)||(a===me.x&&b===me.y)||NPC.some(n=>n.at.some(p=>p[0]===a&&p[1]===b))||S.decor.some(e=>{const q=asObj(e);return a>=q[1]&&a<q[1]+q[3]&&b>=q[2]&&b<q[2]+q[4]});
 if(cells.some(([a,b])=>busy(a,b)))return msg('Tidak bisa diletakkan di situ.');
 S.decor.push(d);applyDecor();if(!reachableAll()){S.decor.pop();applyDecor();return msg('Itu akan menutup jalan.')}
 S.deben-=c[2];save();msg(c[1]+' dipasang. -'+c[2]+' emas')}
function shelf(){const el=q('#isShop');el.innerHTML='';const add=(txt,on,fn)=>{const b=document.createElement('button');b.textContent=txt;if(on)b.className='on';b.onclick=()=>{fn();if(deco)shelf()};el.appendChild(b)};
 add('Selesai',0,decorOff);add('Putar'+(deco.r?' ⟳':''),deco.r,()=>deco.r^=1);add('Ambil',deco.pick==='hapus',()=>deco.pick='hapus');add('Jalan',deco.pick==='jalan',()=>deco.pick='jalan');
 CATALOG.forEach(c=>add(c[1]+' · '+c[2],deco.pick===c[0],()=>deco.pick=c[0]));el.hidden=false}
function decorOff(){deco=null;q('#isShop').hidden=true}
function shop(title,goods){return{label:()=>title,run(){dlg(title,'Persediaan Anda: '+S.deben+' emas.',[...goods.map(([n,h])=>[n+' · '+h+' emas',()=>{if(S.deben<h)return msg('Emas tidak cukup.');S.deben-=h;S.items[n]=(S.items[n]||0)+1;pass(10);msg(n+' masuk ke tas.')}]),['Tidak jadi']])}}}
const fresh_story=()=>window.GP.fresh(),load=()=>window.GP.load(),start=s=>window.GP.start(s);

function talk(n){
 const a=S.aff[n.name]||0,fam=n.role==='family',line=n.say[fam?Math.min(n.say.length-1,Math.floor(a/30)):(S.day+phase())%n.say.length];
 const reward=d=>{S.aff[n.name]=clamp(a+d);if(fam)mark('keluarga')};
 const opts=[['Dengarkan dengan hangat',()=>{if(!S.talk[n.name]){S.talk[n.name]=1;reward(10);pass(15);msg(n.name+' tersenyum. Kedekatan +10')}else msg('Kalian sudah berbincang hari ini.')}]];
 if(fam)Object.keys(S.items).filter(k=>S.items[k]>0).forEach(k=>opts.push(['Beri '+k.toLowerCase(),()=>{if(!--S.items[k])delete S.items[k];const d=/Gelang|Kalung|Minyak|Selendang/.test(k)?20:/Kuda|Boneka/.test(k)&&n.look.small?20:8;reward(d);msg(n.name+' menerima '+k.toLowerCase()+'. Kedekatan +'+d)}]));
 if(fam&&S.bunga>0)opts.push(['Beri teratai',()=>{S.bunga--;reward(15);msg(n.name+' menerima bunga itu dengan gembira. Kedekatan +15')}]);
 opts.push(['Sudahi']);
 dlg(n.name+(fam?'  ·  kedekatan '+a:''),line,opts);
}

/* ---------- gambar ---------- */
let camx=0,camy=0,t=0;
const iso=(x,y)=>[(x-y)*TW/2-camx,(x+y)*TH/2-camy];
const seni=window.Seni(g,iso);
function poly(pts,c){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
const STONE=new Set(['#b9985f','#b89c64','#b8925a','#9e9683','#857a5f','#9e9272','#a98f5c','#a9845c']);
function box(x,y,w,d,h,top,left,right,z=0){
 const a=iso(x,y),b=iso(x+w,y),c=iso(x+w,y+d),e=iso(x,y+d),up=(p,v)=>[p[0],p[1]-v];
 poly([up(e,z),up(c,z),up(c,z+h),up(e,z+h)],left);poly([up(b,z),up(c,z),up(c,z+h),up(b,z+h)],right);poly([up(a,z+h),up(b,z+h),up(c,z+h),up(e,z+h)],top);
 if(h<3||w+d<.8)return;
 // kedalaman: kaki gelap, bibir atas terang, sambungan batu pada bidang tinggi
 const at=(p,r,u,v)=>[p[0]+(r[0]-p[0])*u,p[1]+(r[1]-p[1])*u-v],line=(p,r,u1,u2,v,c,k=1)=>poly([at(p,r,u1,v),at(p,r,u2,v),at(p,r,u2,v+k),at(p,r,u1,v+k)],c);
 for(const[p,r,len]of[[e,c,w],[c,b,d]]){line(p,r,0,1,z,'#2a12283d',Math.min(3,h/3));line(p,r,0,1,z+h-1,'#fff3cc80');poly([at(p,r,0,z),at(p,r,.5/(len*16),z),at(p,r,.5/(len*16),z+h),at(p,r,0,z+h)],'#fff3cc45');
  if(h>=10&&STONE.has(left))for(let v=6,row=0;v<h-3;v+=6,row++){line(p,r,0,1,z+v,'#6b431d4d',.6);line(p,r,0,1,z+v+.6,'#fff3cc40',.6);for(let u=(row%2?.35:.75)/Math.max(len,.6);u<1;u+=.9/Math.max(len,.6))poly([at(p,r,u,z+v-6+.6),at(p,r,u+.6/(len*18),z+v-6+.6),at(p,r,u+.6/(len*18),z+v),at(p,r,u,z+v)],'#6b431d45')}}
 line(e,c,0,1,z+h-.6,'#fff6d890',.6);
}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)};
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
const DRAW={
 gate(x,y){box(x,y,.8,1,44,'#f0ddb0','#b9985f','#d0b074');box(x+2.2,y,.8,1,44,'#f0ddb0','#b9985f','#d0b074');box(x,y,3,1,7,GOLD,'#b8892c','#d6a63c',44);box(x,y,3,1,3,'#2f9c95','#227a74','#27877f',51)},
 house(x,y){box(x,y,3,3,30,'#e3c48c','#b8925a','#d2ac70');box(x-.1,y-.1,3.2,3.2,4,'#c9a36b','#9c7a48','#b08d58',30);box(x+1.2,y+2.9,.7,.1,18,'#5a3410','#4a2a0c','#5a3410');box(x+2.9,y+.5,.1,.5,7,INK,INK,INK,14);box(x+2.9,y+1.8,.1,.5,7,INK,INK,INK,14)},
 stall(x,y,o){box(x,y,2,1,10,'#a5713d','#6b431d','#7a4e24');for(let i=0;i<5;i++){const[a,b]=iso(x+.3+i*.35,y+.5);oval(a,b-13,3,2.5,['#f25f5c','#ffd166','#8fb8ff','#6fa83a','#c98a4b'][(i+x)%5])}for(const[i,j]of[[0,0],[2,0],[0,1],[2,1]])box(x+i-.05,y+j-.05,.1,.1,30,'#6b431d','#6b431d','#6b431d');for(let i=0;i<4;i++)box(x+i*.5,y-.1,.5,1.2,3,i%2?LINEN:o[6],i%2?'#c9bd9d':o[6],i%2?'#ddd2b5':o[6],30)},
 well(x,y){box(x,y,2,2,10,'#cfc7b4','#9e9683','#b3ab97');box(x+.3,y+.3,1.4,1.4,1,'#2a7f95','#2a7f95','#2a7f95',10);box(x+.1,y+.9,.15,.15,30,'#6b431d','#6b431d','#6b431d');box(x+1.75,y+.9,.15,.15,30,'#6b431d','#6b431d','#6b431d');box(x+.1,y+.9,1.8,.15,3,'#8a5a2b','#6b431d','#7a4e24',30)},
 oven(x,y){box(x,y,2,2,14,'#b06a3c','#7d4624','#95542d');const[a,b]=iso(x+1,y+1);oval(a,b-18,16,11,'#a5623c');const[c,d]=iso(x+1,y+2);R(c+2,d-16,9,8,'#2a1a10');R(c+4,d-13,5,4,Math.sin(t*8)>0?'#ff9a2e':'#ffd166');for(let i=0;i<3;i++){const u=(t*.5+i/3)%1;oval(a+Math.sin(u*6)*4,b-30-u*26,3+u*3,2+u*2,'#ffffff30')}},
 loom(x,y){for(const i of[0,1.85])box(x+i,y+.4,.15,.15,28,'#6b431d','#6b431d','#6b431d');box(x,y+.4,2,.15,3,'#8a5a2b','#6b431d','#7a4e24',28);box(x+.15,y+.45,1.7,.05,18,LINEN,'#c8a2c8','#c8a2c8',8)},
 basket(x,y){box(x+.15,y+.15,.7,.7,8,'#c9a05a','#8f6c35','#ab8545');const[a,b]=iso(x+.5,y+.5);oval(a-3,b-10,5,2,'#9fc0c8');oval(a+3,b-11,5,2,'#7fa4ae')},
 papyrus(x,y){const[a,b]=iso(x+.5,y+.5);for(let i=-3;i<=3;i++){const s=Math.sin(t*1.5+i+x)*1.5;R(a+i*3+s,b-24+Math.abs(i)*2,1,24,'#5f8f4a');R(a+i*3-2+s,b-27+Math.abs(i)*2,5,3,'#a9c46a')}},
 boat(x,y){const u=Math.sin(t*1.5);box(x,y,3,1,7,'#a5713d','#6b431d','#7a4e24',u);const[a,b]=iso(x+1.5,y+.5);R(a,b-46,2,38,'#6b431d');poly([[a+2,b-45],[a+22+u*2,b-20],[a+2,b-18]],LINEN);R(a+2,b-30,13,2,'#b23a34')},
 pylon(x,y,o){box(x,y,o[3],2,46,'#e6cf98','#b89c64','#cdb178');box(x+.3,y+.2,o[3]-.6,1.6,14,'#e6cf98','#b89c64','#cdb178',46);box(x+.2,y+.1,o[3]-.4,1.8,4,'#2f9c95','#227a74','#27877f',60);for(const i of[1.5,o[3]-1.5]){const[a,b]=iso(x+i,y+2);R(a-4,b-36,8,18,'#9b2d30');R(a-1,b-33,2,12,GOLD);R(a,b-78,1,20,'#6b431d');R(a+1,b-78+Math.sin(t*4+i),9,5,'#b23a34')}},
 obelisk(x,y){const[a,b]=iso(x+.5,y+.5);seni.obelisk(a,b)},
 god(x,y,o){const w=o[3];box(x,y,w,w,10,'#cfc7b4','#9e9683','#b3ab97');box(x+w*.25,y+w*.25,w*.5,w*.5,w>1?36:24,GOLD,'#b8892c','#d6a63c',10);const[a,b]=iso(x+w/2,y+w/2),h=w>1?58:42;R(a-6,b-h,12,11,'#d6a63c');R(a-3,b-h+4,2,2,INK);R(a+2,b-h+4,2,2,INK);if(w>1){R(a-5,b-h-18,3,18,GOLD);R(a+2,b-h-18,3,18,GOLD)}else oval(a,b-h-5,5,5,'#d9462f')},
 offer(x,y){box(x,y+.2,2,.6,11,GOLD,'#8a5a2b','#a06b33');['#d9a05b','#8fb8ff','#7b2d5b','#6fa83a'].forEach((c,i)=>{const[a,b]=iso(x+.3+i*.45,y+.5);oval(a,b-13,4,3,c)})},
 incense(x,y){box(x+.3,y+.3,.4,.4,14,'#b08d58','#7a5a3a','#94704a');const[a,b]=iso(x+.5,y+.5);R(a-3,b-17,6,3,'#ff9a2e');for(let i=0;i<4;i++){const u=(t*.35+i/4)%1;oval(a+Math.sin(u*7+x)*5,b-20-u*36,2+u*4,2+u*3,'#e8e4f02a')}},
 canal(x,y,o){for(let j=0;j<o[4];j++){seni.water(x,y+j);const[a,b]=iso(x+.5,y+j+(t*.6%1));R(a-4,b-2,6,1,'#9fe3ee')}},
 field(x,y,o){const se=season(),kind=o[5];for(let i=0;i<o[3];i++)for(let j=0;j<o[4];j++){if(!onScreen(x+i,y+j))continue;const[a,b]=iso(x+i+.5,y+j+.5);
   if(se===0){seni.water(x+i,y+j);R(a-5+Math.sin(t*2+i+j)*3,b,6,1,'#9fe3ee');continue}
   const sw=Math.sin(t*2+i*.7+j)*(se===2?1.5:.5);
   for(const[dx,dy]of[[-6,0],[0,3],[6,0],[0,-3]]){const u=a+dx,v=b+dy;if(kind==='sayur'){oval(u,v-2,3,2,se===2?'#3f7a3a':'#6fa83a');if(se===2)R(u,v-3,2,2,'#c9622f')}
    else{const h=se===2?9:4;R(u+sw,v-h,1,h,se===2?(kind==='rami'?'#7f9e4e':'#d9a93a'):'#6fa83a');if(se===2)R(u+sw-1,v-h-2,3,3,kind==='rami'?'#8fb8ff':'#f2c14e')}}}},
 datepalm(x,y){DRAW.palm(x,y);const[a,b]=iso(x+.5,y+.5);for(const dx of[-6,3]){R(a+dx,b-52,4,8,'#a5542a')}},
 chair(x,y){box(x+.25,y+.25,.5,.5,9,'#a5713d','#6b431d','#7a4e24');box(x+.25,y+.25,.5,.12,13,GOLD,'#b8892c','#d6a63c',9)},
 stable(x,y){for(const i of[0,3.85])for(const j of[0,1.85])box(x+i,y+j,.15,.15,30,'#6b431d','#6b431d','#6b431d');box(x+.2,y+.3,3.6,.9,8,'#c9a05a','#8f6c35','#ab8545');box(x-.1,y-.1,4.2,2.2,4,'#b08d58','#7a5a3a','#94704a',30)},
 chariot(x,y){box(x+.3,y+.2,1,.7,12,GOLD,'#b8892c','#d6a63c',6);box(x+1.3,y+.5,.8,.1,3,'#6b431d','#6b431d','#6b431d',8);const[a,b]=iso(x+.6,y+1);wheel(a,b-8)},
 target(x,y){const[a,b]=iso(x+.5,y+.5);R(a-7,b-8,2,8,'#6b431d');R(a+5,b-8,2,8,'#6b431d');oval(a,b-17,10,11,'#f4ecd8');oval(a,b-17,7,8,'#b23a34');oval(a,b-17,4,4,'#f4ecd8');oval(a,b-17,2,2,'#2a1a10')},
 rack(x,y){box(x,y+.3,2,.3,6,'#8a5a2b','#6b431d','#7a4e24');for(let i=0;i<5;i++){const[a,b]=iso(x+.2+i*.4,y+.5);R(a,b-30,1,26,'#7a5230');R(a-1,b-34,3,5,'#c9ced6')}},
 dais(x,y){box(x,y,3,2,6,'#d8c08a','#a98f5c','#bfa36c');box(x+.2,y+.2,2.6,1.6,1,'#9b2d30','#9b2d30','#9b2d30',6)},
 flag(x,y){const[a,b]=iso(x+.5,y+.5);R(a,b-52,2,52,'#6b431d');poly([[a+2,b-51],[a+20,b-47+Math.sin(t*4+x)*3],[a+2,b-40]],'#b23a34')},
 toys(x,y){box(x+.2,y+.3,.4,.3,6,'#c98a4b','#8a5a2b','#a06b33',2);const[a,b]=iso(x+.7,y+.7);oval(a,b-4,4,4,'#b23a68');R(a-9,b-13,3,7,'#c98a4b')},
 bed(x,y){box(x,y,3,2,8,'#8a5a2b','#6b431d','#7a4e24');box(x+.1,y+.1,2.8,1.8,5,LINEN,'#d8ccb0','#e6dcc2',8);box(x+1.2,y+.1,1.7,1.8,2,LAPIS,'#153a68','#1a4478',13);box(x,y,.3,2,22,GOLD,'#b8892c','#d6a63c')},
 chest(x,y){box(x,y,1,1,12,GOLD,'#8a5a2b','#a06b33');box(x+.2,y+.2,.6,.6,3,'#2f9c95','#227a74','#27877f',12)},
 table(x,y){box(x+.2,y+.2,.6,.6,9,'#a5713d','#6b431d','#7a4e24');const[a,b]=iso(x+.5,y+.5);R(a-4,b-17,3,7,'#2f9c95');R(a+1,b-15,3,5,GOLD)},
 lamp(x,y){const[a,b]=iso(x+.5,y+.5);R(a-1,b-22,2,22,'#8a6a2a');R(a-5,b-25,10,4,GOLD);const f=Math.sin(t*9+x)*2;R(a-3,b-31+f/2,6,6-f/2,'#ff9a2e');R(a-1,b-30,2,4,'#ffe27a')},
 curtain(x,y){box(x+.3,y,.3,1,34,'#efe6cf','#d9cdae','#e7dcc0')},
 tub(x,y){box(x,y,3,2,10,'#cfc7b4','#9e9683','#b3ab97');box(x+.3,y+.3,2.4,1.4,1,'#46b6c4','#46b6c4','#46b6c4',10);for(let i=0;i<4;i++){const[a,b]=iso(x+.7+i*.5,y+.6+(i%2)*.6);oval(a,b-11,3,1.5,'#f4a7c0')}},
 jar(x,y){const[a,b]=iso(x+.5,y+.5);oval(a,b-8,7,9,'#b06a3c');R(a-3,b-20,6,5,'#9a5a30');R(a-7,b-9,14,2,GOLD)},
 pot(x,y){const[a,b]=iso(x+.5,y+.5);box(x+.25,y+.25,.5,.5,8,'#b06a3c','#7d4624','#95542d');for(let i=-2;i<=2;i++)R(a+i*3,b-20+Math.abs(i)*2,2,12,'#3f7a3a');R(a-1,b-23,4,4,'#6fa8ff')},
 water(x,y,o){for(let i=0;i<o[3];i++)for(let j=0;j<o[4];j++)if(onScreen(x+i,y+j)){seni.water(x+i,y+j)}const u=Math.sin(t*1.3),[a,b]=iso(x+(t*.3%8),y+.8);oval(a,b-2,14,3,'#0c3a5266');poly([[a-14,b-8+u],[a+14,b-8+u],[a+8,b-2+u],[a-8,b-2+u]],'#8a5a2b');R(a-13,b-8+u,26,1,'#d9a85a');R(a,b-30+u,1.5,22,'#6b431d');poly([[a+2,b-29+u],[a+17,b-12+u],[a+2,b-12+u]],LINEN);poly([[a+2,b-20+u],[a+10,b-12+u],[a+2,b-12+u]],'#d9cdae');R(a+2,b-18+u,9,1.5,'#b23a34')},
 rail(x,y,o){for(let i=0;i<o[3];i++){box(x+i+.4,y+.1,.2,.2,12,LINEN,'#c9bd9d','#ddd2b5');box(x+i,y+.1,1,.2,3,'#efe6cf','#c9bd9d','#ddd2b5',12)}},
 couch(x,y,o){const w=o[3],d=o[4];box(x,y,w,d,8,'#9b2d30','#6f1f22','#82262a');box(x,y,w>d?w:.3,w>d?.3:d,9,GOLD,'#b8892c','#d6a63c',8)},
 throne(x,y){box(x-.5,y,3,2.4,6,'#d8c08a','#a98f5c','#bfa36c');box(x+.4,y+.3,1.2,1,12,GOLD,'#b8892c','#d6a63c',6);box(x+.4,y+.2,1.2,.3,38,GOLD,'#b8892c','#d6a63c',6);const[a,b]=iso(x+1,y+.5);oval(a,b-46,6,6,'#d9462f');R(a-18,b-42,36,3,'#2f9c95')},
 pillar(x,y){box(x+.2,y+.2,.6,.6,52,'#e6cf98','#b89c64','#cdb178');for(const[z,c]of[[6,'#2f9c95'],[11,'#9b2d30'],[40,LAPIS],[45,GOLD]])box(x+.18,y+.18,.64,.64,3,c,c,c,z);box(x,y,1,1,6,'#2f9c95','#227a74','#27877f',52);const[a,b]=iso(x+.5,y+.8);for(let i=-1;i<=1;i++){R(a+i*5-.5,b-38,1,26,i<0?'#fff3cc66':'#8a5a3455')}for(let i=0;i<4;i++){R(a-2,b-36+i*6,4,1,'#7a4f2c');R(a-1+(i%2),b-34+i*6,2,2,'#7a4f2c')}},
 carpet(x,y,o){box(x,y,o[3],o[4],.5,'#9b2d30','#9b2d30','#9b2d30');box(x+.3,y+.3,o[3]-.6,o[4]-.6,.8,'#b23a34','#b23a34','#b23a34')},
 feast(x,y){box(x,y+.3,6,1.4,10,'#a5713d','#6b431d','#7a4e24');['#d9a05b','#7b2d5b','#c9622f',GOLD,'#e0b070','#6fa83a'].forEach((c,i)=>{const[a,b]=iso(x+i+.5,y+1);oval(a,b-13,6,3,'#e8dcc0');oval(a,b-15,4,3,c)})},
 pond(x,y,o){box(x,y,o[3],o[4],4,'#cdbf98','#9e9272','#b5a884');for(let i=0;i<o[3];i++)for(let j=0;j<o[4];j++){g.save();g.translate(0,-4);g.beginPath();[[x+.3,y+.3],[x+o[3]-.3,y+.3],[x+o[3]-.3,y+o[4]-.3],[x+.3,y+o[4]-.3]].map(p=>iso(...p)).forEach(([a,b],n)=>n?g.lineTo(a,b):g.moveTo(a,b));g.clip();seni.water(x+i,y+j);g.restore()}for(let i=0;i<7;i++){const[a,b]=iso(x+1+i,y+.8+(i*7%3)*.6);oval(a,b-6,5,2.5,'#3f7a3a');R(a-2+Math.sin(t+i),b-10,4,4,i%2?'#f4a7c0':'#8fb8ff')}},
 palm(x,y){seni.palm(x,y)},
 flower(x,y){box(x+.1,y+.1,.8,.8,3,'#5f7d3a','#4a6230','#556f35');for(let i=0;i<6;i++){const[a,b]=iso(x+.25+(i%3)*.25,y+.3+(i>2)*.35);R(a,b-9,1,6,'#3f7a3a');R(a-1,b-11,3,3,['#f25f5c','#ffd166','#8fb8ff'][i%3])}},
 statue(x,y){box(x+.1,y+.1,.8,.8,9,'#b8ab8a','#857a5f','#9d916f');box(x+.3,y+.3,.4,.4,22,'#4a4f5a','#2e323a','#3c404a',9);const[a,b]=iso(x+.5,y+.5);R(a-4,b-40,8,8,'#3c404a');R(a-4,b-44,2,5,'#3c404a');R(a+2,b-44,2,5,'#3c404a');R(a-4,b-30,8,2,GOLD)}
};
const PERABOT={throne:['o_throne',.75],bed:['o_bed',.7],chariot:['o_chariot',.7],pillar:['o_pillar',.75],curtain:['o_curtain',.6],table:['o_table',.6],lamp:['o_brazier',.5],jar:['o_jar',.45],chest:['o_chest',.6],offer:['o_altar',.7],harp:['o_harp',.6],sarcophagus:['o_sarcophagus',.7],fan:['o_fan',.45]};
for(const[type,[n,drop]]of Object.entries(PERABOT)){const lama=DRAW[type];DRAW[type]=(x,y,o)=>{const w=o&&o[3]||1,h=o&&o[4]||1,[a,b]=iso(x+w/2,y+h/2);
 if(!stamp(n,a,b+(w+h)*TH/4*drop))return lama&&lama(x,y,o);
 if(type==='lamp'){const f=Math.sin(t*9+x);oval(a,b-24,5+f,6+f,'#ff9a2e44')}}}
function wheel(a,b){g.strokeStyle='#5a3410';g.lineWidth=2;g.beginPath();g.ellipse(a,b,7,8,0,0,7);g.stroke();for(let i=0;i<4;i++){const u=i*.8+(me.ride&&me.p.length?t*10:0);g.beginPath();g.moveTo(a-Math.cos(u)*7,b-Math.sin(u)*8);g.lineTo(a+Math.cos(u)*7,b+Math.sin(u)*8);g.stroke()}}
const arrows=[],prints=[];let negeri=null;
function ride(moving){const[x,y]=iso(me.px+.5,me.py+.5),d=me.flip?-1:1;g.save();g.translate(Math.round(x+d*24),Math.round(y));
 g.restore();stamp('h_horse_'+(moving?1+Math.floor(t*10)%4:0),x+d*26,y+2,d<0);figure(me,x,y-10,false,1);if(!stamp('o_chariot',x,y+5,d<0)){wheel(x,y-6)}R(x+d*14,y-10,d*12,1,'#6b431d')}
/* sprite pixel dari chibi: Paroh dan selir punya pose jalan, lainnya satu pose */
const POSED={Nefret:'nefret',Satiah:'satiah',Ilyra:'ilyra',Tiye:'tiye',Neferu:'neferu',Sitre:'sitre',Selene:'selene',Kiya:'kiya',Iset:'iset',Amani:'amani',Lian:'lian'};
const ART=[[/Khaem/,'khaem'],[/Meryt$/,'meryt'],[/Wazir/,'ptahmose'],[/Jenderal/,'horemkar'],[/Pemanah/,'pemanah'],[/Prajurit/,'prajurit'],[/Pengawal|Penjaga/,'pengawal'],[/Wanita|Dayang|Penenun|Petani Mery/,'dayang'],[/Imam|Pendeta/,'hapu'],[/Pelayan|Roti/,'pelayan'],[/Juru Masak|Pemusik|Pedagang|Ibu Rumah/,'jamuan'],[/Kebun|Gembala/,'pembawaair'],[/Rempah/,'bendahara'],[/Tembikar|Emas/,'pemahat'],[/Nelayan|Petani Ta|Petani Kha/,'pekerja'],[/Pengawas/,'mandor'],[/Petani/,'petani'],[/Tut/,'khaem'],[/Nani/,'meryt']];
const PICS={};function pic(n){if(!PICS[n]){PICS[n]=new Image();PICS[n].src=img('w_'+n)}return PICS[n]}
const img=n=>(window.IMGS&&window.IMGS[n])||'img/'+n+'.webp';
const TINT={1:[244,190,80],2:[80,150,190]},TINTED=new Map();
function tinted(im,o){if(!TINT[o])return im;const k=im.src.slice(-40)+im.width+o+im.height;if(!TINTED.has(k)){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=c.width*Math.floor(c.height*.55)*4;i<p.length;i+=4){const mx=Math.max(p[i],p[i+1],p[i+2]),mn=Math.min(p[i],p[i+1],p[i+2]);if(mx>165&&(mx-mn)/mx<.3)for(let j=0;j<3;j++)p[i+j]=p[i+j]*TINT[o][j]/235}
  x.putImageData(d,0,0);TINTED.set(k,c)}return TINTED.get(k)}
function poseOf(a,moving){const who=a===me?'amenra':POSED[a.name];if(!who)return(ART.find(r=>r[0].test(a.name))||[0,'pelayan'])[1];
 return who+'_'+(a.back?'back':moving?['walk1','side','walk2','side'][Math.floor(t*8)%4]:'idle')}
function figure(a,x,y,moving,scale){const im=pic(poseOf(a,moving));if(!im.complete||!im.width)return 0;
 const src=a===me?tinted(im,S.outfit):im,w=im.width/2*scale,h=im.height/2*scale,bob=moving?Math.abs(Math.sin(t*12))*1.2:Math.sin(t*2.2+a.px*3)*.5;
 g.save();g.translate(Math.round(x*2)/2,Math.round((y+2-bob)*2)/2);g.scale(a.flip?-1:1,1);g.drawImage(src,-w/2,-h,w,h);g.restore();return h}
function actor(a,look,moving){
 let[x,y]=iso(a.px+.5,a.py+.5);const drill=a.role==='soldier'&&!moving&&phase()<3?Math.max(0,Math.sin(t*5))*3:0;
 oval(x+1,y+1,9,3.5,'#2a12284d');
 const h=figure(a,x+drill,y,moving,/Tut|Nani/.test(a.name||'')?.85:1);
 if(look.crownQ&&h){const u=y-h-3;R(x-4,u,9,3,'#ffd34d');R(x-4,u-2,2,2,'#ffd34d');R(x,u-3,2,3,'#ffd34d');R(x+3,u-2,2,2,'#ffd34d')}
}
const SPR={};function spr(n){if(!SPR[n]){SPR[n]=new Image();SPR[n].src=img(n)}return SPR[n]}
/* gambar sprite dengan alas di (x,y); kanvas 2x, jadi 1 piksel sprite = setengah satuan */
function stamp(n,x,y,flip,part){const im=spr(n);if(!im.complete||!im.width)return false;const w=im.width/2,h=im.height/2,k=part||1;
 g.save();g.translate(Math.round(x*2)/2,Math.round(y*2)/2);g.scale(flip?-1:1,1);g.drawImage(im,0,0,im.width,im.height*k,-w/2,-h*k,w,h*k);g.restore();return true}
function animal(a){
 const[x,y]=iso(a.px+.5,a.py+.5),moving=a.p.length>0,f=moving?1+Math.floor(t*(a.kind==='cat'||a.kind==='fennec'?10:7))%4:0;
 oval(x,y+1,{cow:15,horse:15,donkey:13,cheetah:12,goat:9,ibis:5,falcon:5}[a.kind]||8,3,'#2a12284d');
 const punya=!['cat','fennec','falcon','cheetah'].includes(a.kind);
 stamp('h_'+a.kind+'_'+(!moving&&a.back&&punya?'back':f),x,y+2-(moving?0:Math.max(0,Math.sin(t*2+a.w))*.4),a.flip);
}
/* buaya dan kuda nil berendam di Nil */
const SWIM={ladang:[['croc',7,2,0],['hippo',21,1.6,2],['croc',26,2.6,4]],kota:[['hippo',4,1.4,1],['croc',22,1.8,3]]};
function swimmer([kind,sx,sy,ph]){const u=Math.sin(t*.18+ph),[x,y]=iso(sx+u*2.5,sy),dir=Math.cos(t*.18+ph)<0;
 oval(x,y,kind==='hippo'?20:26,6,'#ffffff22');stamp('h_'+kind+'_'+(1+Math.floor(t*3+ph)%4),x,y+1,dir,kind==='hippo'?.68:.78);R(x-16,y+1,32,1,'#bdeef5')}
function wander(a,dt,cx,cy,r,speed){
 a.w-=dt;if(!a.p.length&&a.w<0){a.w=1.5+Math.random()*4;const tx=cx+Math.round((Math.random()-.5)*r*2),ty=cy+Math.round((Math.random()-.5)*r*2);if(free(tx,ty))a.p=path(a.x,a.y,tx,ty)}
 return walk(a,dt,speed);
}
function walk(a,dt,speed){
 if(!a.p.length)return false;const[nx,ny]=a.p[0],dx=nx-a.px,dy=ny-a.py,d=Math.hypot(dx,dy),step=speed*dt;
 a.flip=(dx-dy)<0?1:0;a.back=(dx+dy)<0?1:0;
 if(d<=step){a.px=a.x=nx;a.py=a.y=ny;a.p.shift()}else{a.px+=dx/d*step;a.py+=dy/d*step}
 return true;
}
let near=null,nextEvent=25,rain=0,storm=0,lastPhase=-1,room='';
const CITY_EVENTS=['Kafilah pedagang asing tiba di pasar.','Seekor kambing lepas dan menabrak kios buah.','Musik festival terdengar dari arah kuil.','Perahu besar merapat di pelabuhan.','Anak-anak berkerumun mengikuti Paroh.','Badai pasir mendekati kota!'];
const EVENTS=['Seorang pelayan menjatuhkan vas di koridor.','Pedagang membawa barang dari negeri jauh ke gerbang.','Utusan tiba membawa kabar dari provinsi selatan.','Seorang anak berlari melewati lorong istana.','Perahu kerajaan baru kembali berlayar.','Badai pasir mendekati kota!'];
const dust=Array.from({length:40},()=>[Math.random()*W,Math.random()*H,Math.random()]);
function update(dt){
 t+=dt;
 const sb=q('#isState'),sl=negeri.adaPerkara()?'Negeri ❗':'Negeri';if(sb.textContent!==sl)sb.textContent=sl;
 if(q('#isDlg').hidden&&!negeri.terbuka()){pass(dt*3);nextEvent-=dt;if(nextEvent<0){nextEvent=35+Math.random()*30;const i=Math.floor(Math.random()*EVENTS.length);msg(({latihan:['Seorang prajurit muda memenangkan adu gulat.','Kuda baru tiba di istal.','Pengintai melapor: gurun tenang.','Genderang latihan bertalu.','Roda kereta patah, tukang segera datang.','Badai pasir mendekati kota!'],keluarga:['Meryt tertawa mengejar kucing.','Khaem berlatih pedang kayu.','Tangisan Senu terdengar sebentar lalu reda.','Dayang membawa buah segar.','Harum teratai memenuhi halaman.','Badai pasir mendekati kota!'],kota:CITY_EVENTS,kuil:['Imam meminta audiensi.','Nyanyian pujian menggema di balairung.','Peziarah dari provinsi jauh tiba.','Asap dupa membubung dari ruang suci.','Seekor kucing suci tidur di meja altar.','Badai pasir mendekati kota!'],ladang:['Kawanan bangau mendarat di ladang.','Keledai pengangkut karung mogok di jalan.','Petani menemukan jejak kuda nil di tepi sungai.','Angin utara membawa kesejukan.','Anak sapi baru lahir pagi ini.','Badai pasir mendekati kota!']}[S.map]||EVENTS)[i]);if(i===5)storm=12}}
 storm=Math.max(0,storm-dt);rain=Math.max(0,rain-dt);
 if(!rain&&!storm&&q('#isDlg').hidden&&Math.random()<dt/240){rain=25;msg('Hujan turun, kejadian langka di Mesir.')}
 for(let i=arrows.length;i--;)if((arrows[i].t+=dt*2)>1)arrows.splice(i,1);
 const ph=phase(),moving=walk(me,dt,me.ride?9:4.5);
 if(ph!==lastPhase){lastPhase=ph;NPC.forEach(n=>n.p=path(n.x,n.y,...n.at[ph]))}
 for(const n of NPC){
  n.moving=q('#isDlg').hidden&&((S.map==='kota'||S.map==='ladang')&&ph<3&&(n.role==='kid'||n.role==='walker')?wander(n,dt,...n.at[ph],n.role==='kid'?5:3,n.role==='kid'?3.2:1.6):walk(n,dt,2));n.bt-=dt;
  if(Math.hypot(n.px-me.px,n.py-me.py)<2.2){
   if(!n.moving){n.flip=(me.px-n.px)-(me.py-n.py)<0?1:0;n.back=0}
   if(n.bt<-12){n.bt=2.2;n.bub={citizen:'Yang Mulia!',walker:'*berlutut*',kid:'Wah!',soldier:'Hormat!',guard:'Hormat!',servant:'*membungkuk*',gov:'Laporan, Yang Mulia',priest:'*mengangkat tangan*',family:'♥'}[n.role]||'Yang Mulia'}
  }else if(!n.moving&&n.bt<-20&&Math.random()<dt*.05){n.bt=2;n.bub={cook:'*memasak*',musician:'♪ ♫',gardener:'*menyiram*',guard:'*berjaga*',soldier:'Hiyah!',family:'...'}[n.role]||'*bekerja*'}
 }
 if(moving&&!me.ride){const r=roomAt(me.x,me.y);if((!r||/Latihan|Panah|Kereta|Pasar|Jalan/.test(r[0]))&&(!prints.length||t-prints[prints.length-1][2]>.16))prints.push([me.px+.5+(prints.length%2?.12:-.12),me.py+.5,t])}
 beasts.forEach(a=>wander(a,dt,a.x,a.y,a.kind==='cheetah'?5:3,{cat:2.5,fennec:2.8,cheetah:1.8,falcon:.7}[a.kind]||1.2));
 camx=Math.round(((me.px-me.py)*TW/2-W/2)*2)/2;camy=Math.round(((me.px+me.py)*TH/2-H/2-10)*2)/2;
 // apa yang bisa dilakukan di sini
 near=null;let best=1.9;
 for(const n of NPC){const d=Math.hypot(n.px-me.px,n.py-me.py);if(d<best){best=d;near={npc:n,label:'Bicara: '+n.name}}}
 for(const o of OBJ){if(!o[5])continue;const dx=Math.max(o[1]-me.px,0,me.px-(o[1]+o[3]-1)),dy=Math.max(o[2]-me.py,0,me.py-(o[2]+o[4]-1)),d=Math.hypot(dx,dy);
  if(d<=1.5&&(!near||d<=1)){near={act:o[5],label:ACT[o[5]].label()};break}}
 const b=q('#isAct');q('#isDecor').hidden=S.map!=='istana';b.hidden=!!deco||!near||!q('#isDlg').hidden;if(near&&b.textContent!==near.label)b.textContent=near.label;
 const r=roomAt(me.x,me.y);if(r&&r[0]!==room){room=r[0];q('#isRoom').textContent=room}
 hud();return moving;
}
function hud(){
 const h=String(Math.floor(S.min/60)).padStart(2,'0'),m=String(Math.floor(S.min%60/10)*10).padStart(2,'0');
 const c=`Hari ${S.day} · ${h}.${m} ${PH[phase()]} · ${SEASON[Math.floor((S.day-1)/3)%3]}`,s=`Tenaga ${Math.round(S.energi)} · Kenyang ${Math.round(S.kenyang)} · Emas ${S.deben} · Gandum ${S.gandum} · Rakyat ${S.rakyat} · Tentara ${S.tentara} · Dewa ${S.restu} · Istana ${S.wibawa}`;
 if(q('#isClock').textContent!==c)q('#isClock').textContent=c;if(q('#isStat').textContent!==s)q('#isStat').textContent=s;
}
const onScreen=(x,y)=>{const[a,b]=iso(x+.5,y+.5);return a>-80&&a<W+80&&b>-60&&b<H+90};
function render(moving){
 R(0,0,W,H,'#3b2b1a');seni.tick(t);
 seni.outside(S.map,N,base,W,H,camx,camy);
 for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(onScreen(x,y))seni.floor(x,y,roomAt(x,y),base);
 for(let i=prints.length;i--;){const f=prints[i];if(t-f[2]>6){prints.splice(i,1);continue}const[a,b]=iso(f[0],f[1]);oval(a,b,1.6,.9,`rgba(90,52,28,${.35*(1-(t-f[2])/6)})`)}
 const list=[];
 OBJ.forEach(o=>{const flat=['carpet','water','canal','field'].includes(o[0]);if(flat)DRAW[o[0]](o[1],o[2],o)});
 const HT={pillar:52,throne:40,statue:30,god:44,obelisk:64,pylon:46,house:30,gate:40,stable:26,stall:24,boat:20,curtain:30,lamp:20,bed:14,feast:9,table:9,couch:9,chest:12,jar:14,pot:12,oven:20,well:14,loom:20,dais:7,tub:9,pond:4};
 seni.shadows([...[...wall].map(k=>k.split(',').map(Number)).filter(([x,y])=>onScreen(x,y)).map(([x,y])=>[x,y,1,1,22]),...OBJ.filter(o=>HT[o[0]]&&onScreen(o[1],o[2])).map(o=>[o[1]+.15,o[2]+.15,o[3]-.3,o[4]-.3,HT[o[0]]])],S.min);
 OBJ.forEach(o=>{if(!['carpet','water','canal','field'].includes(o[0])&&onScreen(o[1],o[2]))list.push([o[1]+o[2]+(o[3]+o[4])/2-1,()=>DRAW[o[0]](o[1],o[2],o)])});
 wall.forEach(k=>{const[x,y]=k.split(',').map(Number);if(!onScreen(x,y))return;list.push([x+y,()=>{
  // dinding di depan Paroh dibuat rendah agar tidak menutupi
  const wd=hung(x,y),low=!wd&&x+y>me.px+me.py&&Math.abs((x-y)-(me.px-me.py))<5,h=low?7:26;seni.wall(x,y,h);if(wd)hang(wd,x,y)}])});
 (SWIM[S.map]||[]).forEach(w=>list.push([w[1]+w[2],()=>swimmer(w)]));
 beasts.forEach(a=>{if(onScreen(Math.round(a.px),Math.round(a.py)))list.push([a.px+a.py+.05,()=>animal(a)])});
 NPC.forEach(n=>{if(onScreen(Math.round(n.px),Math.round(n.py)))list.push([n.px+n.py+.1,()=>actor(n,n.look,n.moving)])});
 list.push([me.px+me.py+.15,()=>me.ride?ride(moving):actor(me,OUTFITS[S.outfit][1],moving)]);
 list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 // penanda Paroh
 {const[a,b]=iso(me.px+.5,me.py+.5),u=b-46+Math.sin(t*4)*1.5;poly([[a-5,u-5],[a+5,u-5],[a,u+1]],'#ffd34d')}
 // cahaya sesuai jam, lampu di malam hari, debu dan badai
 const ph=phase(),tint=['#ffd9a01c','#00000000','#ff7a3a38','#0b163f8c'][ph];R(0,0,W,H,tint);
 if(ph>1){g.globalCompositeOperation='lighter';OBJ.forEach(o=>{if(o[0]!=='lamp')return;const[a,b]=iso(o[1]+.5,o[2]+.5),gr=g.createRadialGradient(a,b-24,2,a,b-24,70);gr.addColorStop(0,ph===3?'#ff9a3a66':'#ff9a3a2a');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(a-70,b-94,140,140)});g.globalCompositeOperation='source-over'}
 for(const d of dust){d[0]=(d[0]+(storm?260:6)*.016*(.5+d[2]))%W;d[1]=(d[1]+Math.sin(t+d[2]*9)*.15+H)%H;R(d[0],d[1],storm?9:1,1,storm?'#e8c98acc':'#fff2c066')}
 if(storm)R(0,0,W,H,'#c99a5a40');
 seni.sky(W,H,S.min,camx,camy,rain>0);
 if(rain){R(0,0,W,H,'#2a3f6638');g.strokeStyle='#bfe0ffaa';g.lineWidth=1;g.beginPath();for(let i=0;i<110;i++){const x=(i*97+t*60)%W,y=(i*53+t*320)%H;g.moveTo(x,y);g.lineTo(x-2,y+7)}g.stroke()}
 for(const r of arrows){const[a,b]=iso(r.x+(r.tx-r.x)*r.t+.5,r.y+(r.ty-r.y)*r.t+.5),h=18+Math.sin(r.t*Math.PI)*16;R(a-4,b-h,8,1,'#2a1a10');R(a+3,b-h-1,2,3,'#c9ced6')}
 if(S.map==='kuil'&&S.day%3===0)for(const d of dust)R(d[0],(d[1]+t*18*(.5+d[2]))%H,2,2,d[2]>.5?'#f4a7c0':'#ffd166');
 g.font='8px monospace';g.textAlign='center';
 NPC.forEach(n=>{if(n.bt>0){const[a,b]=iso(n.px+.5,n.py+.5),w=g.measureText(n.bub).width+8;R(a-w/2,b-52,w,11,'#fff6dd');R(a-1,b-41,3,3,'#fff6dd');g.fillStyle=INK;g.fillText(n.bub,a,b-44)}});
}
let raf,last=0,shown=false;
function frame(ts){if(!shown)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;render(update(dt));raf=requestAnimationFrame(frame)}
function show(){shown=true;root.style.display='';last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);msg('Ketuk lantai untuk berjalan. Dekati orang atau benda untuk berinteraksi.')}
function hide(){negeri.tutup();decorOff();shown=false;cancelAnimationFrame(raf);root.style.display='none';S.x=me.x;S.y=me.y;save()}
function goTo(x,y){if(deco&&deco.pick!=='jalan')return place(x,y);if(q('#isDlg').hidden)me.p=path(me.x,me.y,x,y)}
cv.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect(),sx=(e.clientX-b.left)*W/b.width+camx,sy=(e.clientY-b.top)*H/b.height+camy;
 goTo(Math.floor(sx/TW+sy/TH),Math.floor(sy/TH-sx/TW))});
const act=()=>{if(near&&q('#isDlg').hidden){near.npc?talk(near.npc):ACT[near.act].run();save();hud()}};
q('#isAct').onclick=act;
document.addEventListener('keydown',e=>{if(!shown||negeri.terbuka())return;const d={ArrowUp:[-1,-1],ArrowDown:[1,1],ArrowLeft:[-1,1],ArrowRight:[1,-1]}[e.key];if(d){e.preventDefault();goTo(me.x+d[0]*2,me.y+d[1]*2)}if(e.key===' '){e.preventDefault();act()}});
q('#isAgenda').onclick=()=>dlg('Agenda hari ini',AGENDA.map(([k,n])=>(S.done[k]?'✔ ':'◻ ')+n).join('\n'));
q('#isDlg').style.whiteSpace='pre-line';
q('#isMap').onclick=()=>dlg('Peta','Pergi ke mana?',[['Istana',()=>travel('istana')],['Kota dan pasar',()=>travel('kota')],['Kuil',()=>travel('kuil')],['Ladang',()=>travel('ladang')],['Lapangan latihan',()=>travel('latihan')],['Paviliun keluarga',()=>travel('keluarga')],['Tetap di sini']]);
q('#isBag').onclick=()=>dlg('Tas',[...Object.entries(S.items).map(([k,v])=>k+' × '+v),...(S.bunga?['Teratai biru × '+S.bunga]:[])].join('\n')||'Tas masih kosong. Belanja di pasar kota.');
const sinkron=()=>{for(const n of negeri.selirBaru())if(!MAPS.istana.NPC.some(a=>a.name===n)){const a=selirNpc(n);[a.x,a.y]=a.at[phase()];a.px=a.x;a.py=a.y;MAPS.istana.NPC.push(a)}if(S.map==='keluarga')useMap('keluarga')};
negeri=window.Negeri({root,S,save,msg,hud,fajar:()=>pass(1440-S.min+360),sinkron:()=>sinkron()});sinkron();
q('#isState').onclick=()=>{if(negeri.terbuka())return negeri.tutup();decorOff();q('#isDlg').hidden=true;me.p=[];negeri.buka()};
q('#isDecor').onclick=()=>{if(deco)return decorOff();deco={pick:'jalan',r:0};shelf();msg('Pilih benda, lalu ketuk lantai. Ambil: simpan lagi dan uangnya kembali.')};
q('#isWait').onclick=()=>{pass(180);S.kenyang=clamp(S.kenyang-10);save();msg('Tiga jam berlalu.')};
q('#isExit').onclick=()=>{hide();window.GP.title()};
setInterval(()=>{if(shown){S.x=me.x;S.y=me.y;save()}},5000);
applyDecor();
if(S.map!=='istana'&&MAPS[S.map])useMap(S.map);else S.map='istana';
window.Istana={show,hide,_:{get negeri(){return negeri},pass,place:(x,y,t,r)=>{deco={pick:t,r:r||0};place(x,y);deco=null},reachableAll,me,get NPC(){return NPC},get OBJ(){return OBJ},travel,ACT,get S(){return S},goTo,act,get near(){return near}}};
})();
