/* Urusan Negeri: dewan, provinsi, proyek, perang, dan laporan harian.
   Nilai negeri sama dengan nilai cerita. Akibat di sini tidak menurunkan nilai di bawah 5,
   supaya cerita utama tidak tamat hanya karena urusan harian. */
window.Negeri=({root,S,save,msg,hud,fajar,sinkron})=>{
const KEYS={emas:['deben','Emas'],gandum:['gandum','Gandum'],rakyat:['rakyat','Rakyat'],tentara:['tentara','Tentara'],dewa:['restu','Dewa'],istana:['wibawa','Istana']};
const val=k=>S[KEYS[k][0]];
function ubah(fx){const out=[];for(const[k,d]of Object.entries(fx||{})){if(!d)continue;const p=KEYS[k][0],a=S[p],b=Math.max(Math.min(5,a),Math.min(100,a+d));S[p]=b;out.push(KEYS[k][1]+(d>0?' +':' ')+d)}return out.join(' · ')}
const cukup=c=>Object.entries(c).every(([k,v])=>val(k)>=v);
const teks=fx=>Object.entries(fx||{}).filter(e=>e[1]).map(([k,d])=>KEYS[k][1]+(d>0?' +':' ')+d).join(' · ');
const lim=v=>Math.max(0,Math.min(100,v)),acak=a=>a[Math.floor(Math.random()*a.length)];

const PROV=[['delta','Delta Hilir','Lumbung negeri',{gandum:7}],['thebes','Thebes','Kota para imam',{dewa:1,emas:3}],
 ['nubia','Nubia','Tambang emas di selatan',{emas:8}],['sinai','Sinai','Gerbang timur, penghasil prajurit',{tentara:1,emas:2}]];
const PAJAK=[['Ringan',.5,4],['Sedang',1,0],['Berat',1.6,-6]]; // nama, hasil, perubahan kesetiaan per hari
const PROYEK=[['kanal','Kanal Nil',8,{emas:3},{gandum:3},'Gandum +3 setiap hari'],
 ['lumbung','Lumbung Raksasa',6,{emas:4},{},'Paceklik tidak lagi menyusahkan rakyat'],
 ['barak','Barak Prajurit',7,{emas:3,gandum:2},{tentara:2},'Tentara +2 setiap hari'],
 ['kuil','Kuil Amun',9,{emas:4},{dewa:2},'Dewa +2 setiap hari'],
 ['obat','Rumah Pengobatan',6,{emas:3},{rakyat:2},'Rakyat +2 setiap hari'],
 ['piramida','Rumah Jutaan Tahun (kuil pemakaman)',20,{emas:4,gandum:3},{istana:2},'Istana +2 setiap hari, syarat Jubileum gemilang']];

/* perkara dewan: [judul, pembicara, isi, pendapat penasihat lain, pilihan:[teks, akibat, lanjutan?]] ; lanjutan: [hari, akibat, kabar] */
const DEWAN=[
 ['Belalang di Delta','ptahmose','Kawanan belalang mendekati ladang Delta.',['hapu','Ini teguran. Persembahan akan lebih berguna daripada asap.'],
  [['Kerahkan rakyat mengasapi ladang',{rakyat:-4,gandum:6}],['Gelar persembahan penolak bala',{emas:-8,dewa:8},[2,{gandum:-8},'Belalang tetap datang. Sebagian panen Delta habis.']],['Beli gandum cadangan dari negeri asing',{emas:-14,gandum:14}]]],
 ['Utusan Negeri Hatti','utusan','Raja Hatti menawarkan putrinya dan perjanjian damai.',['horemkar','Damai yang dibeli akan dianggap lemah, Yang Mulia.'],
  [['Terima perjanjian, kirim hadiah',{emas:-12,istana:8},[3,{emas:22},'Kafilah Hatti tiba. Perdagangan damai membawa emas.']],['Terima damai tanpa pernikahan',{istana:2,rakyat:3}],['Tolak dengan tegas',{tentara:5,istana:-4},[4,{tentara:-10},'Perbatasan timur diserang. Garnisun kewalahan.']]]],
 ['Gudang yang Berkurang','bendahara','Catatan lumbung tidak cocok dengan isinya.',['ptahmose','Periksa diam-diam. Tuduhan terbuka bisa membuat pejabat resah.'],
  [['Periksa terbuka dan hukum pelakunya',{istana:5,rakyat:4,emas:-3}],['Selidiki diam-diam',{emas:-3},[3,{gandum:16,istana:4},'Penyelidikan berhasil: gandum curian ditemukan kembali.']],['Biarkan demi ketenangan pejabat',{istana:-5},[2,{gandum:-12},'Pencurian lumbung makin berani.']]]],
 ['Perayaan Opet','hapu','Para imam meminta perayaan besar untuk Amun.',['bendahara','Kas tidak selalu bisa mengikuti keinginan para imam.'],
  [['Rayakan semeriah mungkin',{emas:-14,gandum:-8,dewa:12,rakyat:8}],['Rayakan sederhana',{emas:-5,dewa:4,rakyat:2}],['Tunda tahun ini',{dewa:-8,rakyat:-3}]]],
 ['Sumur Kering di Desa Barat','ptahmose','Warga desa barat berjalan jauh demi air.',['horemkar','Prajurit bisa menggali, tetapi latihan akan tertunda.'],
  [['Bayar penggali sumur',{emas:-7,rakyat:8}],['Tugaskan prajurit menggali',{tentara:-5,rakyat:7,istana:2}],['Suruh warga menunggu banjir',{rakyat:-9}]]],
 ['Permintaan Prajurit','horemkar','Prajurit meminta tambahan jatah roti dan bir.',['bendahara','Sekali dinaikkan, sulit diturunkan lagi.'],
  [['Penuhi permintaan',{gandum:-10,tentara:8}],['Beri tanah garapan sebagai gantinya',{rakyat:-3,tentara:5}],['Tolak',{tentara:-9,gandum:2}]]],
 ['Pekerja Mogok','mandor','Para pemahat berhenti bekerja karena upah terlambat.',['bendahara','Upah bisa dicicil setelah panen.'],
  [['Bayar penuh hari ini',{emas:-9,rakyat:7}],['Cicil setelah panen',{rakyat:-2},[3,{emas:-9,rakyat:2},'Cicilan upah dibayar. Para pemahat kembali bekerja.']],['Paksa mereka kembali',{rakyat:-10,istana:3},[2,{istana:-6},'Kabar pemukulan pekerja menyebar ke pasar.']]]],
 ['Penyakit di Pelabuhan','hapu','Demam menyebar di antara para nelayan.',['ptahmose','Menutup pelabuhan akan menghentikan perdagangan.'],
  [['Tutup pelabuhan tiga hari',{emas:-8,rakyat:4}],['Kirim tabib dan obat',{emas:-5,gandum:-4,rakyat:6}],['Doakan saja di kuil',{dewa:3},[2,{rakyat:-12},'Demam menjalar ke seluruh kota.']]]],
 ['Sekolah Juru Tulis','ptahmose','Negeri kekurangan juru tulis yang jujur.',['horemkar','Emasnya lebih berguna untuk tombak.'],
  [['Bangun sekolah',{emas:-10},[4,{istana:10,emas:8},'Angkatan juru tulis pertama merapikan pajak dan arsip.']],['Didik anak bangsawan saja',{istana:3,rakyat:-3}],['Belanjakan untuk tombak',{emas:-8,tentara:8}]]],
 ['Gandum untuk Negeri Tetangga','utusan','Negeri tetangga kelaparan dan meminta bantuan.',['horemkar','Perut kosong membuat mereka lemah. Itu menguntungkan kita.'],
  [['Kirim gandum',{gandum:-14,dewa:4},[4,{emas:14,tentara:5},'Negeri tetangga membalas budi dengan emas dan pasukan bantuan.']],['Jual dengan harga wajar',{gandum:-10,emas:10}],['Tolak',{rakyat:2,istana:-3}]]]
];
const PANGGILAN={ptahmose:'Wazir Ptahmose',horemkar:'Jenderal Horemkar',hapu:'Imam Agung Hapu',bendahara:'Bendahara',utusan:'Utusan',mandor:'Mandor'};
const FORMASI=['Barisan rapat','Pasukan panah','Kereta cepat'],TAKTIK=['Serbuan kereta','Hujan panah','Tembok perisai'];
/* taktik i unggul atas formasi MENANG[i] */
const MENANG=[1,2,0];

const awal=()=>({hari:S.day,prov:Object.fromEntries(PROV.map(p=>[p[0],{setia:60,pajak:1,garnisun:0}])),proyek:{},selesai:[],upah:1,perkara:0,urut:[],tunda:[],ancaman:10,perang:null,formasi:Math.floor(Math.random()*3),intai:0,menang:0,laporan:['Pemerintahanmu dimulai. Jubileum digelar pada hari ke-30.'],jubileum:null,sidang:0});
if(!S.negeri||!S.negeri.prov)S.negeri=awal();
const N=()=>S.negeri;
function perkaraBaru(){const n=N();if(!n.urut.length){n.urut=DEWAN.map((_,i)=>i);for(let i=n.urut.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[n.urut[i],n.urut[j]]=[n.urut[j],n.urut[i]]}}n.perkara=n.urut.pop();n.sidang=1}
if(!N().sidang&&!N().urut.length)perkaraBaru();

/* ---------- harem: kedekatan, momen pribadi, keharmonisan, selir baru ---------- */
/* kedekatan memakai nilai yang sama dengan obrolan di dunia jelajah (S.aff) */
const SELIR={
 Nefret:{umur:25,sifat:'Cerdas dan tegas. Memikirkan masa depan Khaem.',suka:'negara',bonus:{istana:1},ket:'menata administrasi: Istana +1/hari'},
 Satiah:{umur:24,sifat:'Hangat dan berani. Ibu Putri Meryt.',suka:'keluarga',bonus:{tentara:1},ket:'menggalang dukungan prajurit: Tentara +1/hari'},
 Ilyra:{umur:23,sifat:'Tenang dan penuh rahasia. Putri dari negeri seberang.',suka:'kenangan',bonus:{emas:2},ket:'membuka jalur dagang negerinya: Emas +2/hari'},
 Tiye:{umur:24,sifat:'Lembut dan peduli rakyat. Ibu Pangeran Senu.',suka:'rakyat',bonus:{rakyat:1},ket:'merawat yang sakit: Rakyat +1/hari'},
 Neferu:{umur:22,sifat:'Teliti dan setia. Terbiasa merawat arsip kuil.',suka:'keluarga',bonus:{dewa:1},ket:'mengurus sesaji istana: Dewa +1/hari',baru:1,asal:'Putri juru tulis dari Memphis'},
 Sitre:{umur:21,sifat:'Ceria, pandai menjamu tamu negeri.',suka:'rakyat',bonus:{gandum:2},ket:'menjalin persahabatan lumbung: Gandum +2/hari',baru:1,asal:'Putri saudagar gandum dari Delta'},
 Selene:{umur:23,sifat:'Sabar dan gemar membaca bintang.',suka:'kenangan',bonus:{dewa:1},ket:'membaca bintang bersama para imam: Dewa +1/hari',baru:1,asal:'Putri dari pulau di utara'},
 Kiya:{umur:25,sifat:'Lugas dan berani. Mahir berkuda.',suka:'negara',bonus:{tentara:1},ket:'melatih penunggang kuda: Tentara +1/hari',baru:1,asal:'Putri kepala suku perbatasan'},
 Iset:{umur:24,sifat:'Halus tutur katanya, cermat berhitung.',suka:'negara',bonus:{emas:2},ket:'mengawasi perbendaharaan: Emas +2/hari',baru:1,asal:'Putri bendahara dari Thebes'},
 Amani:{umur:23,sifat:'Berwibawa dan dekat dengan rakyatnya.',suka:'rakyat',bonus:{rakyat:1},ket:'merekatkan hubungan dengan Nubia: Rakyat +1/hari',baru:1,asal:'Putri bangsawan dari Nubia'},
 Lian:{umur:22,sifat:'Anggun. Pandai menenun dan meramu obat.',suka:'kenangan',bonus:{emas:1,rakyat:1},ket:'mengajarkan tenunan baru: Emas +1 dan Rakyat +1/hari',baru:1,asal:'Utusan dari negeri jauh di timur'}
};
const TOPIK={negara:'Bicarakan urusan negara',keluarga:'Tanyakan kabar keluarga',kenangan:'Ajak bercerita tentang masa lalunya',rakyat:'Bicarakan keadaan rakyat'};
/* momen pada kedekatan 30, 60, 85: [judul, ucapan, pilihan:[teks, kedekatan, akibat]] */
const MOMEN={
 Nefret:[['Catatan Khaem','Khaem mulai belajar hukum. Maukah Anda mengujinya sendiri?',[['Uji dia dengan sabar',10,{istana:3}],['Serahkan pada para guru',2,{}]]],
  ['Ambisi Seorang Ibu','Hamba ingin Khaem diakui sebagai pewaris.',[['Jujur: ia harus membuktikan diri',8,{istana:5}],['Janjikan sekarang juga',12,{istana:-6}]]],
  ['Sekutu Takhta','Apa pun yang terjadi, hamba akan menjaga takhta Anda.',[['Percayakan arsip kerajaan padanya',10,{istana:8}],['Ucapkan terima kasih',6,{rakyat:3}]]]],
 Satiah:[['Panahan Pagi','Dulu hamba sering memanah bersama ayah. Temani hamba?',[['Ambil busur dan ikut',10,{tentara:3}],['Cukup menonton',4,{}]]],
  ['Kegelisahan','Hamba merasa tersisih ketika urusan negeri menyita Anda.',[['Sediakan satu sore untuknya',12,{}],['Jelaskan beban Paroh',3,{istana:2}]]],
  ['Janji Meryt','Meryt ingin belajar memimpin seperti saudaranya.',[['Izinkan ia belajar',10,{rakyat:4,istana:3}],['Tunggu ia lebih besar',4,{}]]]],
 Ilyra:[['Surat dari Seberang','Sepucuk surat datang dari negeri hamba. Hamba takut membukanya sendiri.',[['Temani ia membaca',10,{}],['Minta penasihat memeriksanya',-4,{istana:3}]]],
  ['Rahasia Keluarga','Paman hamba berhubungan dengan orang-orang Zarkan.',[['Percayai dan lindungi dia',12,{tentara:6}],['Awasi dia diam-diam',-8,{istana:5}]]],
  ['Rumah Baru','Hamba tidak lagi merasa asing di sini.',[['Beri ia taman dari negerinya',10,{emas:-10,dewa:6}],['Genggam tangannya',8,{}]]]],
 Tiye:[['Tabib Kecil','Anak seorang pelayan demam. Bolehkah hamba merawatnya?',[['Bantu dengan obat istana',10,{rakyat:4,emas:-3}],['Izinkan saja',6,{rakyat:2}]]],
  ['Rumah Sembuh','Rakyat butuh tempat berobat yang dekat.',[['Sisihkan emas untuknya',12,{emas:-12,rakyat:10}],['Janjikan setelah panen',2,{}]]],
  ['Doa untuk Senu','Hamba hanya ingin Senu tumbuh menjadi orang baik.',[['Didik ia bersama-sama',10,{dewa:5,rakyat:3}],['Ia akan menjadi prajurit',3,{tentara:4}]]]],
 Neferu:[['Masih Canggung','Hamba belum terbiasa dipanggil selir.',[['Beri ia waktu',10,{}],['Minta selir lain membimbing',6,{istana:2}]]],
  ['Buku Sesaji','Hamba menemukan sesaji kuil sering tidak sampai.',[['Selidiki bersama',10,{dewa:6,emas:4}],['Serahkan pada imam',3,{dewa:2}]]],
  ['Setia','Sejak dahulu hamba hanya ingin berguna.',[['Jadikan ia pengurus sesaji',12,{dewa:8}],['Katakan ia sudah sangat berarti',10,{}]]]],
 Sitre:[['Jamuan Pertama','Bolehkah hamba menjamu para pedagang Delta?',[['Izinkan',10,{emas:6,gandum:-4}],['Lain waktu',0,{}]]],
  ['Lumbung Ayah','Ayah hamba bersedia meminjamkan gandum saat paceklik.',[['Terima dengan hormat',8,{gandum:14}],['Tolak agar tidak berutang',4,{istana:4}]]],
  ['Tawa di Istana','Istana terlalu sunyi. Mari adakan malam musik.',[['Adakan untuk semua',12,{emas:-8,rakyat:6,istana:4}],['Cukup untuk keluarga',10,{}]]]],
 Selene:[['Langit Malam','Bintang di sini berbeda dari rumah hamba. Maukah Anda menamainya bersama?',[['Naik ke atap bersamanya',10,{}],['Panggil imam ahli bintang',4,{dewa:3}]]],
  ['Pertanda','Hamba melihat tanda banjir Nil akan datang terlambat.',[['Siapkan cadangan gandum',10,{gandum:10,emas:-6}],['Tunggu pendapat para imam',0,{dewa:2}]]],
  ['Pulang','Kapal dari negeri hamba merapat. Hamba memilih tetap di sini.',[['Kirim hadiah untuk keluarganya',12,{emas:-10,istana:6}],['Katakan istana ini rumahnya',10,{}]]]],
 Kiya:[['Kuda Liar','Ada kuda yang tidak mau ditunggangi siapa pun. Izinkan hamba mencoba.',[['Izinkan dan temani',10,{tentara:3}],['Larang, terlalu berbahaya',-3,{}]]],
  ['Suku Hamba','Kaum hamba meminta padang rumput untuk musim kering.',[['Berikan sebagian padang',10,{tentara:8,rakyat:-3}],['Tawarkan gandum sebagai ganti',6,{gandum:-10,rakyat:2}]]],
  ['Di Sisi Paroh','Jika perang datang, hamba ingin berkuda di samping Anda.',[['Angkat ia sebagai pelatih pasukan',12,{tentara:8}],['Minta ia menjaga istana',6,{istana:6}]]]],
 Iset:[['Angka yang Ganjil','Catatan perbendaharaan tidak cocok dengan isi gudang.',[['Periksa bersama',10,{emas:10}],['Serahkan pada Bendahara',0,{istana:2}]]],
  ['Nama Keluarga','Ayah hamba dituduh menggelapkan emas. Hamba mohon diadili dengan jujur.',[['Buka sidang terbuka',8,{istana:8}],['Hentikan perkara diam-diam',12,{istana:-6}]]],
  ['Timbangan','Hamba ingin takaran pasar diseragamkan.',[['Tetapkan takaran kerajaan',12,{rakyat:8,emas:4}],['Biarkan adat pasar',2,{}]]]],
 Amani:[['Lagu Nubia','Hamba merindukan lagu-lagu dari selatan.',[['Undang pemusik Nubia',10,{emas:-5,rakyat:4}],['Minta ia menyanyi untuk Anda',8,{}]]],
  ['Pekerja Tambang','Para pekerja tambang emas jatuh sakit karena terik.',[['Beri waktu istirahat dan air',12,{rakyat:8,emas:-8}],['Tambah mandor',-6,{emas:6}]]],
  ['Jembatan Dua Negeri','Ayah hamba ingin bersumpah setia di hadapan Anda.',[['Sambut dengan upacara',12,{istana:6,emas:-6,tentara:5}],['Terima lewat utusan',4,{istana:2}]]]],
 Lian:[['Teh Sore','Hamba membawa daun dari negeri hamba. Maukah Anda mencicipinya?',[['Minum bersamanya',10,{}],['Minta tabib mencicipi dulu',-2,{istana:2}]]],
  ['Alat Tenun','Para penenun bisa belajar pola baru jika diberi alat.',[['Buatkan bengkel tenun',12,{emas:-10,rakyat:8}],['Ajarkan di istana saja',5,{istana:3}]]],
  ['Surat ke Timur','Hamba ingin mengabari raja hamba bahwa Mesir memperlakukan hamba baik.',[['Sertakan utusan dagang',12,{emas:12}],['Biarkan surat pribadi',8,{}]]]]
};
const AMBANG=[30,60,85];
const H=()=>{const n=N();if(!n.harem)n.harem={baru:[],rukun:70,sudah:{},kunjung:0,momen:{},lama:{}};return n.harem};
const daftar=()=>['Nefret','Satiah','Ilyra','Tiye',...H().baru];
const jatah=()=>daftar().length>6?3:2;
const dekat=s=>S.aff[s]||0, ubahDekat=(s,d)=>S.aff[s]=lim(dekat(s)+d);
const rukun=d=>{H().rukun=lim(H().rukun+d)};
function temui(s,d,r){const h=H();h.kesan=h.kesan||{};h.kesan[s]=d>=10?'charming':'normal';h.sudah[s]=1;h.kunjung++;h.lama[s]=0;
 // selir yang sama ditemui terus menimbulkan iri
 if(h.terakhir===s){rukun(-6);pesan+=' Selir lain mulai iri.'}else rukun(2+(r||0));h.terakhir=s;ubahDekat(s,d)}
function haremHariBaru(catat){
 const h=H();let jauh=0;
 for(const s of daftar()){h.lama[s]=(h.lama[s]||0)+1;if(h.lama[s]>4){ubahDekat(s,-3);if(jauh++<3)rukun(-1);if(h.lama[s]===5)catat(s+' merasa dilupakan.')}
  }
 // hanya empat selir terdekat yang membantu tiap hari, agar nilai negeri tidak cepat penuh
 for(const s of daftar().filter(x=>dekat(x)>=60).sort((a,b)=>dekat(b)-dekat(a)).slice(0,4)){const t=ubah(SELIR[s].bonus);if(t)catat(s+' membantu: '+t)}
 if(h.rukun<30)catat('Harem berselisih. '+ubah({istana:-3}));
 h.sudah={};h.kunjung=0;h.kesan={};
}
function potret(s,mood){return gambarOrang(s.toLowerCase()+'_'+mood)}
function tabHarem(box){
 const h=H(),k=E('div','kartu');k.appendChild(E('b','','Keharmonisan harem '+h.rukun+(h.rukun<30?' — BERSELISIH':'')));k.appendChild(bar(h.rukun));
 k.appendChild(E('small','','Kunjungan hari ini '+h.kunjung+'/'+jatah()+'. Menemui selir yang sama berturut-turut menimbulkan iri; lebih dari 4 hari tanpa kabar membuat mereka menjauh. Bantuan harian datang dari paling banyak 4 selir terdekat.'));box.appendChild(k);
 const g=E('div','grid');
 for(const s of daftar()){const d=SELIR[s],c=E('div','kartu'),o=E('div','orang'),t=E('div'),a=dekat(s);t.style.flex='1';
  const siap=(h.momen[s]||0)<3&&a>=AMBANG[h.momen[s]||0];
  o.appendChild(potret(s,(h.kesan||{})[s]||(siap?'serious':h.lama[s]>4?'thinking':a>=60?'charming':'normal')));o.appendChild(t);c.appendChild(o);
  t.appendChild(E('b','',s+' · '+d.umur+' tahun'));t.appendChild(E('small','',d.sifat));t.appendChild(E('div','','Kedekatan '+a));t.appendChild(bar(a));
  t.appendChild(E('small','',(a>=60?'✔ ':'Pada kedekatan 60: ')+d.ket));
  const m=h.momen[s]||0;
  if(m<3&&a>=AMBANG[m]){const[judul,ucap,opsi]=MOMEN[s][m];c.appendChild(E('b','','♥ '+judul));c.appendChild(E('div','','“'+ucap+'”'));
   for(const[label,dk,fx]of opsi){const butuh=Object.fromEntries(Object.entries(fx).filter(e=>e[1]<0&&(e[0]==='emas'||e[0]==='gandum')).map(([x,y])=>[x,-y]));
    tombol(c,label,teks(fx),()=>{h.momen[s]=m+1;ubahDekat(s,dk);pesan=s+': '+label+'. '+ubah(fx)},0,!cukup(butuh))}}
  else{const bisa=!h.sudah[s]&&h.kunjung<jatah();
   for(const[id,label]of Object.entries(TOPIK))tombol(c,label,'',()=>{const cocok=id===d.suka;pesan=cocok?s+' berbinar. Itu hal yang ia pedulikan.':s+' mendengarkan dengan sopan.';temui(s,cocok?10:4)},0,!bisa);
   tombol(c,'Jalan di taman','keharmonisan +2',()=>{pesan='Sore yang tenang bersama '+s+'.';temui(s,6,2)},0,!bisa);
   tombol(c,'Beri hadiah','Emas -8',()=>{pesan=s+' menerima hadiahmu.';ubah({emas:-8});temui(s,12,-3)},0,!bisa||val('emas')<8)}
  g.appendChild(c)}
 box.appendChild(g);
 const u=E('div','kartu');u.appendChild(E('b','','Mengangkat selir baru'));box.appendChild(u);
 const calon=Object.keys(SELIR).filter(s=>SELIR[s].baru&&!h.baru.includes(s));
 if(!calon.length){u.appendChild(E('div','','Tidak ada calon lain saat ini.'));return}
 u.appendChild(E('small','','Syarat: Istana 55, keharmonisan 50, Emas 25 untuk rumah tangganya. Selir lain akan merasa tersaingi.'));
 const boleh=val('istana')>=55&&h.rukun>=50&&val('emas')>=25;
 const cg=E('div','grid');u.appendChild(cg);
 for(const s of calon){const d=SELIR[s],o=E('div','orang'),t=E('div');o.appendChild(potret(s,boleh?'charming':'normal'));o.appendChild(t);cg.appendChild(o);
  t.appendChild(E('b','',s+' · '+d.umur+' tahun'));t.appendChild(E('small','',d.asal+'. '+d.sifat));t.appendChild(E('small','',d.ket+' (pada kedekatan 60)'));
  tombol(t,'Angkat '+s+' sebagai selir','',()=>{for(const x of daftar())ubahDekat(x,-8);h.baru.push(s);S.aff[s]=25;h.lama[s]=0;(h.kesan=h.kesan||{})[s]='surprised';rukun(-15);pesan=s+' diangkat menjadi selir. '+ubah({emas:-25,istana:3,rakyat:2});n_lapor(pesan);sinkron()},0,!boleh)}
}
const n_lapor=t=>N().laporan.unshift(t);

/* ---------- pergantian hari ---------- */
function hariBaru(){
 const n=N(),L=[],catat=t=>L.push(t),musim=Math.floor((S.day-1)/3)%3;
 // pajak provinsi
 const hasil={};
 for(const[id,nama,,h]of PROV){const p=n.prov[id];
  if(p.setia>=25)for(const[k,v]of Object.entries(h))hasil[k]=(hasil[k]||0)+Math.round(v*PAJAK[p.pajak][1]*(p.setia<45?.5:1));
  p.setia=lim(p.setia+PAJAK[p.pajak][2]+(p.garnisun?3:0)+(val('rakyat')<30?-4:0)+Math.floor(Math.random()*5)-2);
  if(p.setia<25)catat('⚠ '+nama+' memberontak. Pajaknya terhenti sampai diatasi.')}
 catat('Pajak masuk: '+(teks(hasil)||'tidak ada'));ubah(hasil);
 // kebutuhan negeri
 const makan=3+(musim===0?1:0),upkeep=Math.ceil(val('tentara')/45)+Object.values(n.prov).filter(p=>p.garnisun).length;
 catat('Kebutuhan: makan rakyat '+makan+' gandum, ransum prajurit '+upkeep+' gandum');ubah({gandum:-makan-upkeep});
 if(musim===2)catat('Musim panen: '+ubah({gandum:10}));
 if(val('gandum')<=10&&!n.selesai.includes('lumbung'))catat('Paceklik! '+ubah({rakyat:-7,tentara:-3}));
 // proyek
 for(const[id,nama,lama,biaya,bonus]of PROYEK){
  if(n.selesai.includes(id)){ubah(bonus);continue}
  if(!(id in n.proyek))continue;
  const b={...biaya};if(n.upah)b.emas=(b.emas||0)+1;
  if(!cukup(b)){catat(nama+': terhenti, biaya tidak cukup.');continue}
  ubah(Object.fromEntries(Object.entries(b).map(([k,v])=>[k,-v])));
  n.proyek[id]+=n.upah?1:2;ubah({rakyat:n.upah?1:-4});
  if(n.proyek[id]>=lama){delete n.proyek[id];n.selesai.push(id);catat('✔ '+nama+' selesai dibangun! '+ubah({istana:8}))}
 }
 // akibat tertunda
 n.tunda=n.tunda.filter(t=>{if(S.day<t[0])return true;catat(t[2]+' '+ubah(t[1]));return false});
 // ancaman Zarkan
 n.ancaman=lim(n.ancaman+6+Math.floor(Math.random()*5));
 if(n.ancaman>=100){n.ancaman=45;const p=acak(PROV);n.prov[p[0]].setia=lim(n.prov[p[0]].setia-30);catat('⚔ Zarkan menyerbu '+p[1]+'! '+ubah({rakyat:-10,emas:-10,istana:-8}))}
 haremHariBaru(catat);
 if(n.sidang)catat('Perkara kemarin tidak diputuskan. '+ubah({istana:-3}));
 perkaraBaru();n.intai=0;n.formasi=Math.floor(Math.random()*3);
 if(S.day>=30&&!n.jubileum){
  const nilai=Object.keys(KEYS).reduce((a,k)=>a+val(k),0)/6+n.selesai.length*6+n.menang*5+(n.selesai.includes('piramida')?15:0);
  n.jubileum=nilai>=112?'Jubileum Gemilang: namamu akan dipahat abadi.':nilai>=92?'Jubileum Meriah: negeri menghormatimu.':nilai>=68?'Jubileum Sederhana: takhtamu bertahan.':'Jubileum Muram: para pejabat mulai berbisik.';
  catat('★ '+n.jubileum)}
 n.laporan=['— Hari '+S.day+' —',...L,...n.laporan].slice(0,60);
 save();hud();msg('Fajar hari ke-'+S.day+'. Laporan negeri sudah menunggu.');if(el.hidden===false)gambar();
}

/* ---------- tampilan ---------- */
const css=document.createElement('style');css.textContent=`
#ng{position:absolute;inset:0;background:#120b06f2;z-index:5;display:flex;flex-direction:column;padding:14px 22px;gap:10px;color:#fbe9bd;font-size:19px;line-height:1.4}
#ng[hidden]{display:none}
#ng nav{display:flex;gap:8px}#ng button{font:inherit;cursor:pointer;background:#10203f;color:#fbe9bd;border:2px solid #d9a441;border-radius:8px;padding:9px 18px}
#ng button.on{background:#1f7a78}#ng button:disabled{opacity:.4;cursor:default}
#ng .st{font-size:18px;color:#ffd978}
#ng .isi{flex:1;overflow-y:auto}
#ng .kartu{background:#f6e4bd;color:#3b2412;border:3px solid #d9a441;border-radius:10px;padding:14px 18px;margin-bottom:10px}
#ng .kartu button{background:#fff3d4;color:#3b2412;border-color:#1f7a78;margin:6px 8px 0 0;text-align:left}
#ng .kartu button.on{background:#1f7a78;color:#fff}
#ng small{display:block;font-size:15px;opacity:.75}
#ng .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}#ng .grid .kartu{margin:0}
#ng .grid .kartu button{padding:6px 11px;font-size:16px;margin:5px 6px 0 0}
#ng .orang{display:flex;gap:16px;align-items:flex-start}#ng .orang img{width:120px;height:150px;object-fit:cover;object-position:top;flex:0 0 auto}
#ng .bar{height:14px;background:#0003;border-radius:7px;overflow:hidden;margin:5px 0}#ng .bar i{display:block;height:100%;background:#1f7a78}`;
document.head.appendChild(css);
const el=document.createElement('div');el.id='ng';el.hidden=true;root.appendChild(el);
let tab='lapor',pesan='';
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
function tombol(parent,label,sub,fn,on,off){const b=E('button',on?'on':'',label);if(sub)b.appendChild(E('small','',sub));b.disabled=!!off;b.onclick=()=>{fn();save();hud();gambar()};parent.appendChild(b);return b}
const gambarOrang=n=>{const i=E('img');i.src=(window.IMGS&&window.IMGS[n])||'img/'+n+'.webp';i.alt=PANGGILAN[n]||n;return i};
const bar=v=>{const b=E('div','bar'),i=E('i');i.style.width=lim(v)+'%';b.appendChild(i);return b};

const TAB={
 harem:tabHarem,
 lapor(box){const n=N(),k=E('div','kartu');
  k.appendChild(E('b','',n.jubileum?'★ '+n.jubileum:'Menuju Jubileum: hari '+S.day+' dari 30'));
  k.appendChild(E('div','','Proyek selesai '+n.selesai.length+'/'+PROYEK.length+' · Kemenangan perang '+n.menang+' · Ancaman Zarkan '+n.ancaman+'%'));tombol(k,'Akhiri hari ▶',n.sidang?'perkara dewan belum diputuskan (Istana -3 jika dilewati)':'lanjut ke fajar berikutnya',()=>fajar());box.appendChild(k);
  const l=E('div','kartu');n.laporan.forEach(t=>l.appendChild(E('div','',t)));box.appendChild(l)},
 dewan(box){const n=N(),k=E('div','kartu');
  if(!n.sidang){k.appendChild(E('b','','Dewan sudah bubar untuk hari ini.'));k.appendChild(E('div','','Perkara berikutnya datang saat fajar.'));box.appendChild(k);return}
  const[judul,siapa,isi,[lawan,kata],pilihan]=DEWAN[n.perkara];
  const o=E('div','orang');o.appendChild(gambarOrang(siapa));const t=E('div');t.appendChild(E('b','',judul));t.appendChild(E('div','',PANGGILAN[siapa]+': '+isi));t.appendChild(E('div','',PANGGILAN[lawan]+': “'+kata+'”'));o.appendChild(t);o.appendChild(gambarOrang(lawan));k.appendChild(o);
  for(const[label,fx,lanjut]of pilihan){const butuh=Object.fromEntries(Object.entries(fx).filter(e=>e[1]<0&&(e[0]==='emas'||e[0]==='gandum')).map(([a,b])=>[a,-b]));
   tombol(k,label,teks(fx)+(lanjut?' · ada akibat di kemudian hari':''),()=>{pesan=label+'. '+ubah(fx);n.sidang=0;if(lanjut)n.tunda.push([S.day+lanjut[0],lanjut[1],lanjut[2]]);n.laporan.unshift('Keputusan: '+label)},0,!cukup(butuh))}
  box.appendChild(k)},
 provinsi(box){const n=N(),g=E('div','grid');
  for(const[id,nama,ket,h]of PROV){const p=n.prov[id],k=E('div','kartu');
   k.appendChild(E('b','',nama+(p.setia<25?' — MEMBERONTAK':'')));k.appendChild(E('small','',ket+' · hasil dasar '+teks(h)));k.appendChild(E('div','','Kesetiaan '+p.setia));k.appendChild(bar(p.setia));
   PAJAK.forEach(([t,,s],i)=>tombol(k,'Pajak '+t,(s>0?'setia +':'setia ')+s,()=>p.pajak=i,p.pajak===i));
   tombol(k,p.garnisun?'Tarik garnisun':'Pasang garnisun',p.garnisun?'hemat 1 gandum/hari':'setia +3, 1 gandum/hari',()=>p.garnisun^=1,p.garnisun);
   if(p.setia<25){tombol(k,'Redam dengan pasukan','Tentara -12, Rakyat -4',()=>{p.setia=45;pesan=nama+' ditundukkan. '+ubah({tentara:-12,rakyat:-4})},0,val('tentara')<20);
    tombol(k,'Berunding','Emas -15, Gandum -10',()=>{p.setia=55;p.pajak=0;pesan=nama+' kembali setia. '+ubah({emas:-15,gandum:-10,rakyat:4})},0,!cukup({emas:15,gandum:10}))}
   g.appendChild(k)}
  box.appendChild(g)},
 proyek(box){const n=N(),k=E('div','kartu');k.appendChild(E('div','','Kebijakan pekerja'));
  tombol(k,'Pekerja diupah','Emas +1 per proyek, Rakyat +1/hari',()=>n.upah=1,n.upah);
  tombol(k,'Kerja paksa','dua kali lebih cepat, Rakyat -4/hari per proyek',()=>n.upah=0,!n.upah);box.appendChild(k);
  const g=E('div','grid');
  for(const[id,nama,lama,biaya,,ket]of PROYEK){const c=E('div','kartu'),done=n.selesai.includes(id),jalan=id in n.proyek;
   c.appendChild(E('b','',nama+(done?' ✔':'')));c.appendChild(E('small','',ket));c.appendChild(bar(done?100:jalan?n.proyek[id]/lama*100:0));
   if(!done)tombol(c,jalan?'Hentikan':'Mulai bangun',jalan?'kemajuan akan hilang':lama+' hari kerja · per hari: '+Object.entries(biaya).map(([a,b])=>KEYS[a][1]+' '+b).join(', '),()=>{if(jalan)delete n.proyek[id];else n.proyek[id]=0},0,!jalan&&Object.keys(n.proyek).length>=2);
   g.appendChild(c)}
  box.appendChild(g);box.appendChild(E('div','st','Paling banyak dua proyek berjalan bersamaan.'))},
 perang(box){const n=N(),k=E('div','kartu'),w=n.perang;
  const o=E('div','orang');o.appendChild(gambarOrang('zarkan'));const t=E('div');t.style.flex='1';o.appendChild(t);k.appendChild(o);box.appendChild(k);
  if(!w){t.appendChild(E('b','','Raja Zarkan · ancaman '+n.ancaman+'%'));t.appendChild(bar(n.ancaman));
   t.appendChild(E('div','','Jika ancaman mencapai 100%, Zarkan menyerbu provinsi. Serang lebih dulu untuk menekannya.'));
   t.appendChild(E('div','',n.intai?'Laporan mata-mata: musuh memakai '+FORMASI[n.formasi].toLowerCase()+'.':'Formasi musuh belum diketahui.'));
   tombol(t,'Kirim mata-mata','Emas -6',()=>{ubah({emas:-6});n.intai=1},0,n.intai||val('emas')<6);
   const mulai=(pimpin)=>{n.perang={kita:val('tentara')+(pimpin?35:20),musuh:35+n.ancaman*.35+n.menang*7,babak:1,pimpin,log:[]};ubah({gandum:-10})};
   tombol(t,'Kirim Jenderal Horemkar','Gandum -10',()=>mulai(0),0,!cukup({gandum:10,tentara:25}));
   tombol(t,'Pimpin sendiri','Gandum -10, semangat pasukan lebih tinggi, taruhan wibawa',()=>mulai(1),0,!cukup({gandum:10,tentara:25}));
   if(!cukup({gandum:10,tentara:25}))t.appendChild(E('small','','Perlu Gandum 10 dan Tentara 25.'))}
  else{t.appendChild(E('b','','Pertempuran · babak '+w.babak+' dari 3'));
   t.appendChild(E('div','','Pasukan Mesir '+Math.max(0,Math.round(w.kita))));t.appendChild(bar(w.kita));
   t.appendChild(E('div','','Pasukan Zarkan '+Math.max(0,Math.round(w.musuh))));t.appendChild(bar(w.musuh));
   t.appendChild(E('div','',n.intai?'Formasi musuh: '+FORMASI[n.formasi]:'Formasi musuh tidak terlihat.'));
   t.appendChild(E('small','','Kereta unggul atas panah · panah unggul atas kereta cepat · perisai unggul atas barisan rapat'));
   TAKTIK.forEach((tk,i)=>tombol(t,tk,'',()=>serang(i)));
   w.log.forEach(x=>t.appendChild(E('div','',x)))}}
};
function serang(i){
 const n=N(),w=n.perang,f=n.formasi,unggul=MENANG[i]===f,kalah=i===(f+1)%3;
 // tiap taktik: unggul atas satu formasi, imbang atas satu, lemah atas satu
 const kena=Math.round((unggul?26:kalah?9:16)*(.85+Math.random()*.3)),balas=Math.round((unggul?7:kalah?22:13)*(.85+Math.random()*.3));
 w.musuh-=kena;w.kita-=balas;
 w.log.unshift('Babak '+w.babak+': '+TAKTIK[i]+' melawan '+FORMASI[f].toLowerCase()+' — '+(unggul?'unggul!':kalah?'terpukul.':'seimbang.'));
 w.babak++;n.formasi=Math.floor(Math.random()*3);
 if(w.babak>3||w.kita<=0||w.musuh<=0){
  const menang=w.musuh<=0||w.kita>w.musuh,rugi=Math.round(Math.min(30,Math.max(4,(val('tentara')+(w.pimpin?35:20)-w.kita)*.45)));
  n.perang=null;n.intai=0;
  if(menang){n.menang++;n.ancaman=lim(n.ancaman-55);pesan='Kemenangan! '+ubah({tentara:-rugi,emas:18,istana:w.pimpin?10:5,rakyat:4})}
  else{n.ancaman=lim(n.ancaman-10);pesan='Pasukan dipukul mundur. '+ubah({tentara:-rugi-6,istana:w.pimpin?-12:-5,rakyat:-5})}
  n.laporan.unshift(pesan);tab='perang';
 }
}
function gambar(){
 el.innerHTML='';
 const nav=E('nav');for(const[id,t]of[['lapor','Laporan'],['dewan','Dewan'+(N().sidang?' ❗':'')],['harem','Harem'],['provinsi','Provinsi'],['proyek','Pembangunan'],['perang','Perang']]){const b=E('button',tab===id?'on':'',t);b.onclick=()=>{tab=id;pesan='';gambar()};nav.appendChild(b)}
 const x=E('button','','Tutup ✕');x.style.marginLeft='auto';x.onclick=tutup;nav.appendChild(x);el.appendChild(nav);
 el.appendChild(E('div','st',Object.keys(KEYS).map(k=>KEYS[k][1]+' '+val(k)).join('  ·  ')));
 if(pesan)el.appendChild(E('div','st','➤ '+pesan));
 const isi=E('div','isi');TAB[tab](isi);el.appendChild(isi);
}
function buka(t){tab=t||(N().sidang?'dewan':'lapor');pesan='';el.hidden=false;gambar()}
function tutup(){el.hidden=true}
return{buka,tutup,hariBaru,selirBaru:()=>H().baru,terbuka:()=>!el.hidden,adaPerkara:()=>!!N().sidang};
};
