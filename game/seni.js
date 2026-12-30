/* Seni pixel dunia jelajah. Kanvas 852x480 (2 piksel gambar per 1 satuan permainan).
   Semua tekstur dibuat sekali lalu disimpan; matahari datang menurut jam permainan. */
window.Seni=(g,iso)=>{
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const hash=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*2246822519)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const noise=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,k=y-j,u=f*f*(3-2*f),v=k*k*(3-2*k),a=hash(i,j,s),b=hash(i+1,j,s),c=hash(i,j+1,s),d=hash(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
/* tangga warna: bayangan condong dingin, sorotan condong hangat */
const ramp=base=>{const[r,gr,b]=hex(base);return[[r*.66,gr*.62,b*.74],[r*.82,gr*.8,b*.86],[r*.93,gr*.92,b*.94],[r,gr,b],[r*1.05+4,gr*1.04+3,b],[r*1.12+12,gr*1.1+8,b*1.02+2]].map(c=>c.map(v=>Math.min(255,v|0)))};
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

/* ---------- tekstur lantai 64x32 ---------- */
function paint(w,h,fn){const[c,k]=mk(w,h),im=k.createImageData(w,h),d=im.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const col=fn(x,y);if(!col)continue;const i=(y*w+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}
 k.putImageData(im,0,0);return c}
const TILES=new Map();
function tile(mat,base,v){
 const key=mat+base+v;if(TILES.has(key))return TILES.get(key);
 const R=ramp(base),lapis=[36,92,140],gold=[222,176,78],leaf=[[74,112,52],[108,148,62],[152,178,84]];
 const c=paint(64,32,(px,py)=>{
  const sx=px+.5-32,sy=py+.5;if(Math.abs(sx)/32+Math.abs(sy-16)/16>1.035)return null;
  const a=Math.min(.999,Math.max(0,(sx/32+sy/16)/2)),b=Math.min(.999,Math.max(0,(sy/16-sx/32)/2)); // koordinat petak
  const dith=(BAYER[(px&3)+(py&3)*4]/16-.47)*.55,n=noise(px/9,py/6,v+3),fine=hash(px,py,v);
  let t=3+(n-.5)*1.1+dith,col=null;
  if(mat==='pasir'){
   const wave=Math.sin((a*1.6+b*.5+noise(px/17,py/11,v)*.9)*6.283);
   if(wave>.86)t+=1.1;else if(wave<-.9)t-=.9;
   const gx=(px>>1),gy=(py>>1),p=hash(gx,gy,v+9);if(p>.985)t=5;else if(hash(gx,gy-1,v+9)>.985)t=1;
  }else if(mat==='batu'){
   const two=v%3,cut=two===1?a:b,half=two&&cut>.5?1:0,uu=two===1?(a*2)%1:a,vv=two===2?(b*2)%1:b;
   t=3+(hash(v,half,5)-.5)*1.3+(n-.5)*.9+dith;
   const eu=Math.min(uu,1-uu)*(two===1?16:32),ev=Math.min(vv,1-vv)*(two===2?16:32);
   if(Math.min(eu,ev)<.9)t=1.1;else if(uu*(two===1?16:32)<2.4||vv*(two===2?16:32)<2.4)t+=1;else if(Math.min(eu,ev)<2.4)t-=.5;
   if(v%5===3&&Math.abs(a-.35-noise(b*9,1,v)*.3)<.022&&b>.25&&b<.8)t=1.3;
   if(fine>.975)t-=1;
  }else if(mat==='ubin'){
   const u=(a*2)%1,w=(b*2)%1,e=Math.min(u,1-u,w,1-w)*16;
   t=3+((Math.floor(a*2)+Math.floor(b*2))%2?.55:-.15)+(n-.5)*.7+dith;
   if(e<.8)t=1.4;else if(u*16<2||w*16<2)t+=1.1;
   if(Math.abs(a-.5)+Math.abs(b-.5)<.11)col=Math.abs(a-.5)+Math.abs(b-.5)<.055?gold:lapis;
  }else if(mat==='rumput'){
   t=3+(noise(px/13,py/8,v)-.5)*2+dith;
   const cx=Math.floor(px/4),cy=Math.floor(py/4),r=hash(cx,cy,v),bx=cx*4+1+(r*2|0);
   if(r>.45&&px===bx&&py%4>0)t+=py%4===1?1.8:.9;else if(r>.45&&px===bx+1&&py%4===3)t-=1.3;
   if(r>.965&&px%4<2&&py%4<2)col=[[244,226,150],[235,150,170],[150,180,235]][v%3];
  }else if(mat==='tanah'){
   const f=(b*4)%1;t=3+(f<.18?-1.6:f<.34?-.6:f>.72?.9:0)+(n-.5)*1.2+dith;if(fine>.97)t+=1;
  }else if(mat==='kayu'){
   const f=(b*5)%1,pl=Math.floor(b*5);t=3+(hash(pl,v,2)-.5)*1.4+Math.sin(a*26+noise(a*5,pl,v)*7)*.35+dith;
   if(f<.11)t=1.2;else if(f<.24)t+=.8;if(Math.abs(a-hash(pl,v,3))<.025)t=1.4;
  }
  return col||R[Math.max(0,Math.min(5,Math.round(t)))];
 });
 TILES.set(key,c);return c;
}
const MAT={'Kamar Paroh':'kayu','Pemandian':'ubin','Balkon Nil':'batu','Ruang Tahta':'batu','Aula Makan':'batu','Taman Teratai':'rumput',
 'Kamar Permaisuri':'ubin','Kamar Anak':'kayu','Halaman Keluarga':'batu','Ruang Suci':'batu','Balairung Tiang':'batu','Pelataran Suci':'batu',
 'Ladang Gandum':'tanah','Ladang Jelai':'tanah','Lapangan Latihan':'pasir','Lapangan Panah':'pasir','Istal Kereta':'tanah','Jalur Kereta':'pasir','Pelabuhan Nil':'kayu','Tepi Nil':'tanah'};
function floor(x,y,room,base){
 const[a,b]=iso(x,y);let mat,col;
 if(room){const n=room[0];mat=MAT[n]||(/Ladang|Kebun|Kandang|Sawah/i.test(n)?'tanah':/Taman/i.test(n)?'rumput':'batu');col=room[5]}
 else{mat='pasir';col=base}
 g.drawImage(tile(mat,col,Math.floor(hash(x,y,11)*8)),a-16,b,32,16);
 return mat;
}

/* ---------- air Nil: 12 bingkai ---------- */
const WATER=[];
for(let f=0;f<12;f++)for(let v=0;v<2;v++){const ph=f/12*6.283;
 WATER[f*2+v]=paint(64,32,(px,py)=>{const sx=px+.5-32,sy=py+.5;if(Math.abs(sx)/32+Math.abs(sy-16)/16>1.035)return null;
  const a=(sx/32+sy/16)/2,b=(sy/16-sx/32)/2,d=(BAYER[(px&3)+(py&3)*4]/16-.47)*.6;
  const w1=Math.sin(a*12.566+Math.sin(b*6.283+ph)*1.4+ph),w2=Math.sin(b*12.566+Math.sin(a*6.283-ph)*1.6-ph);
  const caust=1-Math.min(Math.abs(w1),Math.abs(w2));
  if(caust>.93&&hash(px>>2,py>>1,v)>.35)return[164,232,226];
  if(caust>.82)return[84,186,192];
  const t=noise(px/15+v*7,py/9,4)+d*.35+Math.sin((py+px*.35)/4+ph)*.08;
  return t>.66?[52,152,172]:t>.4?[36,128,158]:t>.2?[28,108,144]:[24,92,128]});
}
let time=0;
function water(x,y){const[a,b]=iso(x,y);g.drawImage(WATER[(Math.floor(time*7+(x+y)*1.5)%12)*2+((x*7+y*3)&1)],a-16,b,32,16)}

/* ---------- wajah dinding batu ---------- */
const quad=(A,B,u,v,h,i,c)=>{const p=(s,z)=>[A[0]+(B[0]-A[0])*s,A[1]+(B[1]-A[1])*s-z];g.fillStyle=c;g.beginPath();[p(u,h),p(v,h),p(v,i),p(u,i)].forEach(([x,y],n)=>n?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const FACES=new Map();
function face(left,v,h){ // sisi dinding 16 x h, sudah miring
 const key=(left?1:0)+','+v+','+h;if(FACES.has(key))return FACES.get(key);
 const R=ramp(left?'#cdab74':'#e2c38c'),H=h*2;
 const c=paint(32,H+16,(px,py)=>{const slope=left?(px+.5)/2:(32-px-.5)/2,z=py+.5-slope;if(z<0||z>H)return null;
  const up=H-z,row=Math.floor(up/10),off=(row%2)*13+v*5,bx=(px+off)%27;
  const d=(BAYER[(px&3)+(py&3)*4]/16-.47)*.6;
  let t=3+(noise(px/6+v*9,up/6,1)-.5)*1.5+d+(hash(Math.floor((px+off)/27),row,v)-.5);
  if(up%10<1)t=.8;else if(bx<1)t=1;else if(up%10>8.2)t+=1.2;else if(up%10<2.4)t-=.7;
  if(z<3)t+=.8;if(up<7)t-=(7-up)/5; // cahaya di puncak, gelap di kaki
  if(hash(px,py,v+20)>.975)t-=1.3;
  return R[Math.max(0,Math.min(5,Math.round(t)))]});
 FACES.set(key,c);return c;
}
const GLYPH=['01110100010111000100011100','11111001000111010001000100','00100011101010100100001010','10001010100010001110111110','01100100101110000100011111'];
function glyphs(A,B,v,h){ // ukiran hieroglif
 const k=GLYPH[v%GLYPH.length];for(let i=0;i<25;i++)if(k[i]==='1'){const s=.34+(i%5)*.065,z=h*.62-Math.floor(i/5)*1.6,x=A[0]+(B[0]-A[0])*s,y=A[1]+(B[1]-A[1])*s-z;g.fillStyle='#7a4f2c';g.fillRect(x,y,1,1.5);g.fillStyle='#f8e3b4';g.fillRect(x,y+1.5,1,.5)}
}
function wall(x,y,h){
 const e=iso(x,y+1),c=iso(x+1,y+1),b=iso(x+1,y),a=iso(x,y),v=Math.floor(hash(x,y,31)*4),H=Math.round(h);
 g.drawImage(face(1,v,H),e[0],e[1]-H,16,H+8);g.drawImage(face(0,v,H),c[0],b[1]-H,16,H+8);
 g.fillStyle='#f4dfae';g.beginPath();[a,b,c,e].forEach(([px,py],n)=>n?g.lineTo(px,py-H):g.moveTo(px,py-H));g.closePath();g.fill();
 g.fillStyle='#fff0c8';g.fillRect(a[0]-1,a[1]-H+1,2,1);
 if(H>20){ // lis pirus-merah-emas
  for(const[A,B]of[[e,c],[c,b]]){quad(A,B,0,1,H-6,H-3,'#2b8f8b');quad(A,B,0,1,H-9,H-7.5,'#a0342f');quad(A,B,0,1,H-3.5,H-3,'#e8bb55');for(let s=.1;s<1;s+=.25)quad(A,B,s,s+.08,H-5.5,H-4,'#1d4e89')}
  if(hash(x,y,44)>.62)glyphs(e,c,v+x,H);else if(hash(x,y,45)>.7)glyphs(c,b,v+y,H);
 }
}

/* ---------- pohon palem (6 bingkai goyang) ---------- */
function palmSprite(f,v){
 const[c,k]=mk(160,190);k.translate(80,184);const sway=Math.sin(f/6*6.283)*3,lean=v?9:-7,H=112+v*14;
 const at=s=>[lean*s*s*1.4,-H*s];
 for(let i=0;i<22;i++){const s=i/22,[x,y]=at(s),w=13-s*5;
  k.fillStyle='#5a3a20';k.fillRect(x-w/2,y-7,w,7);k.fillStyle='#8a6038';k.fillRect(x-w/2,y-7,w*.68,5);k.fillStyle='#b88a52';k.fillRect(x-w/2+1,y-7,w*.3,3);k.fillStyle='#3c2614';k.fillRect(x-w/2-1,y-2,w+2,1)}
 const[tx,ty]=at(1);
 const frond=(dx,dy,dark)=>{const ex=tx+dx+sway,ey=ty+dy,cx=tx+dx*.45+sway*.4,cy=ty+dy*.35-30;
  for(let i=1;i<=20;i++){const s=i/21,x=(1-s)*(1-s)*tx+2*(1-s)*s*cx+s*s*ex,y=(1-s)*(1-s)*ty+2*(1-s)*s*cy+s*s*ey,len=17*(1-Math.abs(s-.45))+2;
   const gx=2*(1-s)*(cx-tx)+2*s*(ex-cx),gy=2*(1-s)*(cy-ty)+2*s*(ey-cy),gl=Math.hypot(gx,gy)||1,ux=gx/gl,uy=gy/gl;
   for(const side of[-1,1]){const lx=x+(ux*.75-uy*side*.62)*len,ly=y+(uy*.75+ux*side*.62)*len+len*.28;
    k.strokeStyle=dark?(side<0?'#2f6330':'#244f2a'):(side<0?'#7cae45':'#4c8a38');k.lineWidth=2.4;k.beginPath();k.moveTo(x,y);k.lineTo(lx,ly);k.stroke()}}
  k.strokeStyle=dark?'#4d6b2a':'#b5c95e';k.lineWidth=1.8;k.beginPath();k.moveTo(tx,ty);k.quadraticCurveTo(cx,cy,ex,ey);k.stroke()};
 for(const[dx,dy]of[[-52,-18],[50,-22],[-24,-44],[28,-42],[2,-50]])frond(dx,dy,1);
 for(const[dx,dy]of[[-64,22],[62,26],[-46,4],[48,2],[-14,20],[18,24]])frond(dx,dy,0);
 for(let i=0;i<14;i++){const x=tx-10+(i%5)*5,y=ty+4+Math.floor(i/5)*5+(i%2)*2;k.fillStyle='#7a3212';k.beginPath();k.arc(x,y,3,0,7);k.fill();k.fillStyle='#d9772c';k.fillRect(x-2,y-2,2,2)}
 return c;
}
const PALMS=[0,1].map(v=>Array.from({length:6},(_,f)=>palmSprite(f,v)));
function palm(x,y){const[a,b]=iso(x+.5,y+.5),v=Math.floor(hash(x,y,7)*2);g.drawImage(PALMS[v][Math.floor(time*2.2+hash(x,y,8)*6)%6],a-40,b-92,80,95)}

/* ---------- monumen ---------- */
function pyramid(w){ // w = lebar satuan permainan
 const W=w*2,H=Math.round(w*1.18),mid=W*.56,top=H-4,[c,k]=mk(W,H);
 const R=[ramp('#d9ab66'),ramp('#a8744e')];
 const src=paint(W,H,(px,py)=>{const s=py/top;let side,edge;
  const base=py-top*.86;
  const lx=mid*(1-s),rx=mid+(W-mid)*s;if(px<lx||px>rx)return null;
  const bottom=px<mid?top*.86+(px/mid)*(top*.14+3):top*.86+((W-px)/(W-mid))*(top*.14+3);if(py>bottom)return null;
  side=px<mid+(px-mid)*0?0:1;
  const course=Math.floor(py/7),bx=(px+course*11)%19,d=(BAYER[(px&3)+(py&3)*4]/16-.47)*.7;
  let t=3+(noise(px/14,py/9,6)-.5)*1.8+d+(hash(Math.floor((px+course*11)/19),course,3)-.5)*1.1;
  if(py%7===0)t-=1.6;else if(py%7===1)t+=1.1;else if(bx===0)t-=1.1;
  if(Math.abs(px-mid)<2)t+=side?-.6:1.4;
  if(hash(px>>1,py>>1,13)>.985)t-=1.5;
  if(s<.11){const G=[[138,92,30],[176,122,38],[214,160,56],[240,192,76],[255,220,120],[255,244,190]];return G[Math.max(0,Math.min(5,Math.round(t-(side?1.4:-.6))))]}
  return R[side][Math.max(0,Math.min(5,Math.round(t)))]});
 return src;
}
function sphinx(){
 const[c,k]=mk(260,190);
 const P=(pts,col)=>{k.fillStyle=col;k.beginPath();pts.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.closePath();k.fill()};
 P([[4,150],[210,150],[254,168],[48,168]],'#e8c88c');P([[4,150],[48,168],[48,188],[4,170]],'#9c7448');P([[48,168],[254,168],[254,188],[48,188]],'#c49a62');
 P([[20,150],[24,108],[50,82],[100,80],[140,100],[152,150]],'#c99a5e');P([[24,108],[50,82],[100,80],[120,90],[70,96],[40,120]],'#e6bd7e');
 k.fillStyle='#b8874e';k.beginPath();k.ellipse(52,124,32,28,0,0,7);k.fill();k.fillStyle='#d6a768';k.beginPath();k.ellipse(48,119,24,19,0,0,7);k.fill();
 for(const[y,x]of[[138,90],[150,110]]){P([[x,y],[x+112,y],[x+122,y+9],[x+118,y+16],[x,y+16]],'#ddb072');P([[x,y],[x+112,y],[x+116,y+4],[x,y+4]],'#f2cf92');for(let i=0;i<3;i++){k.fillStyle='#8a6038';k.fillRect(x+104+i*5,y+9,2,7)}}
 P([[118,104],[176,104],[170,146],[126,150]],'#c4935a');
 P([[108,40],[126,14],[166,12],[186,40],[196,96],[170,104],[124,104],[98,96]],'#e3b24e');
 for(let i=0;i<9;i++){k.strokeStyle='#1d4e89';k.lineWidth=4;k.beginPath();k.moveTo(126-i*3.2,20+i*9.5);k.lineTo(112,26+i*9.5);k.moveTo(168+i*3,20+i*9.5);k.lineTo(182,26+i*9.5);k.stroke()}
 P([[124,34],[170,34],[168,74],[156,92],[138,92],[126,74]],'#d9a86a');P([[124,34],[142,34],[138,92],[126,74]],'#efc486');P([[156,34],[170,34],[168,74],[156,92]],'#b8864e');
 k.fillStyle='#e8bb55';k.fillRect(122,26,50,8);k.fillStyle='#1d4e89';k.fillRect(143,12,8,18);k.fillStyle='#c8402f';k.fillRect(145,16,4,5);
 for(const x of[131,153]){k.fillStyle='#5a3018';k.fillRect(x,48,11,2);k.fillStyle='#fff4dc';k.fillRect(x+1,52,9,4);k.fillStyle='#2a1a10';k.fillRect(x+4,52,4,4)}
 P([[146,56],[152,70],[142,70]],'#a8743f');k.fillStyle='#8a4a34';k.fillRect(139,77,17,3);k.fillStyle='#b06a4a';k.fillRect(141,80,13,2);
 k.fillStyle='#1d4e89';k.fillRect(141,92,12,18);k.fillStyle='#e8bb55';for(let i=0;i<4;i++)k.fillRect(141,94+i*5,12,2);
 for(let i=0;i<900;i++){const x=hash(i,1)*260|0,y=hash(i,2)*190|0,d=k.getImageData(x,y,1,1).data;if(d[3]){k.fillStyle=i%2?'#00000022':'#ffffff22';k.fillRect(x,y,2,1)}}
 return c;
}
const PYR=[pyramid(230),pyramid(150),pyramid(96)],SPH=sphinx();
function obelisk(a,b){const poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(a+x,b+y):g.moveTo(a+x,b+y));g.closePath();g.fill()};
 poly([[-12,0],[0,6],[0,0],[-12,-6]],'#8d744f');poly([[0,6],[12,0],[12,-6],[0,0]],'#b39668');poly([[-12,-6],[0,-12],[12,-6],[0,0]],'#d8bd8c');
 poly([[-7,-5],[0,-1],[0,-92],[-4,-92]],'#e8c089');poly([[0,-1],[7,-5],[4,-92],[0,-92]],'#a87a4e');poly([[-4,-92],[0,-106],[0,-90]],'#ffe39a');poly([[0,-106],[4,-92],[0,-90]],'#c8922f');
 for(let i=0;i<11;i++){g.fillStyle='#8a5a34';g.fillRect(a-3+(i%2),b-84+i*7,2,3);g.fillRect(a-1,b-81+i*7,2,1)}}

/* ---------- pemandangan di luar peta ---------- */
const LAND=[['pyr',0,-9,3],['pyr',1,-10,13],['pyr',2,-6,20],['sphinx',0,4,-5],['obelisk',0,-2,6],['obelisk',0,-2,12],['pyr',2,13,-8],['obelisk',0,11,-2]];
const isNile=(map,x,y,N)=>y<-1&&y>-7&&(map==='istana'?x>15:map==='kota'||map==='ladang');
function outside(map,N,base,W,H,camx,camy){
 const u0=camx/16,v0=camy/8,x0=Math.floor((u0+v0)/2)-2,x1=Math.ceil((u0+W/16+v0+H/8)/2)+2,y0=Math.floor((v0-u0-W/16)/2)-2,y1=Math.ceil((v0+H/8-u0)/2)+2;
 const trees=[];
 for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){if(x>=0&&y>=0&&x<N&&y<N)continue;const[a,b]=iso(x,y);if(a<-20||a>W+20||b<-20||b>H+4)continue;
  if(isNile(map,x,y,N)){water(x,y);if(y===-2){g.fillStyle='#d9f2e855';g.fillRect(a-6+Math.sin(time*2+x)*3,b+13,12,1)}continue}
  if(isNile(map,x,y-1,N)||isNile(map,x,y+1,N)){g.drawImage(tile('rumput','#7f9a4a',(x&7)),a-16,b,32,16);if(hash(x,y,5)>.55)trees.push([x+y,'reed',x,y]);continue}
  floor(x,y,null,base);
  const dune=Math.sin(x*.55+y*.2+noise(x/5,y/5,2)*3);if(dune>.55){g.fillStyle=`rgba(255,232,180,${(dune-.55)*.45})`;dia(a,b)}else if(dune<-.6){g.fillStyle=`rgba(120,70,40,${(-.6-dune)*.4})`;dia(a,b)}
  const r=hash(x,y,17);
  if(r>.955&&(x<-1||y<-7||x>N||y>N))trees.push([x+y,'palm',x,y]);else if(r<.03)trees.push([x+y,'rock',x,y]);else if(r>.93&&r<=.945)trees.push([x+y,'bush',x,y]);
 }
 for(const[t,i,x,y]of LAND){if(map==='kuil'&&t==='sphinx')continue;const lx=x<0?x:Math.min(x,N-3),ly=y<0?y:y;trees.push([lx+ly,t,lx,ly,i])}
 trees.sort((p,q)=>p[0]-q[0]);
 for(const[,t,x,y,i]of trees){const[a,b]=iso(x+.5,y+.5);if(a<-130||a>W+130||b<-20||b>H+140)continue;
  if(t==='palm')palm(x,y);
  else if(t==='rock'){ov(a,b+1,7,2.5,'#3b23141f');ov(a,b-2,5,3.5,'#9a7a58');ov(a-1,b-3,3,2,'#c4a47a');ov(a+5,b,2,1.5,'#8a6c4e')}
  else if(t==='bush'){for(let j=-3;j<=3;j++){g.fillStyle=j%2?'#6c8c3e':'#8fa84e';g.fillRect(a+j*2+Math.sin(time*1.6+j+x)*.6,b-7+Math.abs(j),1,7-Math.abs(j))}}
  else if(t==='reed'){for(let j=-4;j<=4;j+=2){const s=Math.sin(time*1.4+j+x)*1.2;g.fillStyle='#4f7d38';g.fillRect(a+j+s*.5,b-10,1,11);g.fillStyle=j%4?'#c9a458':'#8fae4e';g.fillRect(a+j+s-.5,b-14+Math.abs(j)/2,2,5)}}
  else if(t==='pyr'){const p=PYR[i];ov(a+14,b-4,p.width*.3,p.height*.06,'#5a301833');g.globalAlpha=.94;g.drawImage(p,a-p.width/4,b-p.height/2+6,p.width/2,p.height/2);g.globalAlpha=1}
  else if(t==='sphinx')g.drawImage(SPH,a-62,b-88,130,95);
  else obelisk(a,b);
 }
}
function dia(a,b){g.beginPath();g.moveTo(a,b);g.lineTo(a+16,b+8);g.lineTo(a,b+16);g.lineTo(a-16,b+8);g.closePath();g.fill()}
function ov(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}

/* ---------- bayangan matahari ---------- */
function shadows(items,min){ // items: [x,y,lebar,dalam,tinggi]; satu isian agar tidak menumpuk gelap
 const h=min/60;if(h<5||h>=20)return;
 const lean=Math.max(-1,Math.min(1,(h-12.5)/6.5)),ox=-lean*1.15,oy=.35+Math.abs(lean)*.15;
 g.fillStyle=`rgba(58,32,48,${.3-Math.abs(lean)*.07})`;g.beginPath();
 for(const[x,y,w,d,ht]of items){const L=ht/34,base=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],pts=[...base,...base.map(([a,b])=>[a+ox*L,b+oy*L])].map(p=>iso(...p));
  hull(pts).forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath()}
 g.fill('nonzero');
}
function hull(p){p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const q of p){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q)}
 for(const q of[...p].reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q)}
 return lo.slice(0,-1).concat(up.slice(0,-1))}

/* ---------- suasana ---------- */
const[VIG,vk]=mk(426,240);{const gr=vk.createRadialGradient(213,110,90,213,125,270);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#1c0a2466');vk.fillStyle=gr;vk.fillRect(0,0,426,240)}
const[CLOUD,ck]=mk(200,100);{for(let i=0;i<9;i++){const x=45+hash(i,3)*110,y=35+hash(i,4)*30,r=26+hash(i,5)*20,gr=ck.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,'#3a2a5020');gr.addColorStop(1,'#3a2a5000');ck.fillStyle=gr;ck.fillRect(x-r,y-r,r*2,r*2)}}
function sky(W,H,min,camx,camy,wet){
 const h=min/60,day=h>=6&&h<19;
 if(day||wet)for(let i=0;i<3;i++){const x=((i*520+time*9-camx)%1100+1100)%1100-300,y=((i*230+time*3-camy)%560+560)%560-150;g.drawImage(CLOUD,x,y,300,150)}
 if(day&&!wet&&(h<10||h>15.5)){g.globalCompositeOperation='lighter';const from=h<10?1:-1;
  for(let i=0;i<4;i++){const x=(from>0?W*.05:W*.55)+i*48+Math.sin(time*.35+i)*9,gr=g.createLinearGradient(x,0,x+from*90,H);gr.addColorStop(0,h<10?'#ffd98a2e':'#ff9a4a2a');gr.addColorStop(1,'#0000');g.fillStyle=gr;
   g.beginPath();g.moveTo(x,0);g.lineTo(x+14+i*4,0);g.lineTo(x+from*120+40+i*6,H);g.lineTo(x+from*120,H);g.fill()}
  g.globalCompositeOperation='source-over'}
 g.drawImage(VIG,0,0,W,H);
}
return{floor,water,wall,palm,obelisk,outside,shadows,sky,hash,tick:t=>time=t};
};
