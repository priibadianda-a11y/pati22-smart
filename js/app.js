const $=q=>document.querySelector(q),N=Object.fromEntries(NODES.map(n=>[n.id,n])),na="Data belum tersedia";
const PPT={FG:[5,7],FEKG:[38,46],GFEDCB:[36,43],GJICB:[58,69],GMNO:[48,58],GMO:[42,50],GKLMO:[72,85]};
const time=p=>{const k=total(p),[a,b]=PPT[p.join("")]||[Math.round(k*60/46),Math.round(k*60/38)];return k?`${a}–${b} menit${PPT[p.join("")]?" (PPT)":" (asumsi 38–46 km/jam)"}`:"0 menit"};
const show=p=>p.map(v=>`${v} ${N[v].nama}`).join(" → ");
const table=(h,rows)=>`<div class="scroll"><table><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
const card=(judul,p,cls)=>`<div class="card ${cls}"><h3>${judul}</h3>${p?`<p>${show(p)}</p><p><b>${total(p)} km</b>, ${p.length-1} ruas, ${p.length} simpul<br>Estimasi: ${time(p)}</p><a class="btn" target="_blank" href="${gmaps(p)}">BUKA DI GOOGLE MAPS</a>`:"<p>Rute tidak ditemukan</p>"}</div>`;
const q=v=>encodeURIComponent((v==="F"?"Desa Kutoharjo, ":"Kecamatan "+N[v].nama.replace(" (Kota)","")+", ")+"Kabupaten Pati");
const gmaps=p=>p.length<2?`https://www.google.com/maps/search/?api=1&query=${q(p[0])}`:`https://www.google.com/maps/dir/?api=1&origin=${q(p[0])}&destination=${q(p.at(-1))}&waypoints=${p.slice(1,-1).map(q).join("%7C")}`;
let hl={};
function draw(){
  const on=(p,a,b,o)=>p&&p.some((v,i)=>(v===a&&p[i+1]===b)||(!o&&v===b&&p[i+1]===a));
  let s=`<svg viewBox="615 170 660 600" role="img" aria-label="Graf berbobot Pati"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`,lab="";
  for(const[a,b,w,o]of EDGES){const A=N[a],B=N[b],dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy),x=dx/l*23,y=dy/l*23;
    const c=on(hl.short,a,b,o)?"s":on(hl.long,a,b,o)?"l":on(hl.alt,a,b,o)?"a":o?"one":"two";
    s+=`<line class="${c}" x1="${A.x+x}" y1="${A.y+y}" x2="${B.x-x}" y2="${B.y-y}" ${o?'marker-end="url(#ar)"':""}/>`;
    lab+=`<text class="w" x="${A.x+dx/2}" y="${A.y+dy/2-4}">${w} km</text>`}
  s+=lab+NODES.map(n=>`<g class="node" tabindex="0" data-id="${n.id}">${ROUNDABOUTS.includes(n.id)?`<circle class="round" cx="${n.x}" cy="${n.y}" r="29"/>`:""}<circle cx="${n.x}" cy="${n.y}" r="21"/><text class="k" x="${n.x}" y="${n.y+5}">${n.id}</text><text x="${n.x}" y="${n.y+42}">${n.nama}</text></g>`).join("")+"</svg>";
  document.querySelectorAll(".graph").forEach(e=>e.innerHTML=s);
}
function popup(id){
  const n=N[id],nb=EDGES.filter(e=>e[0]===id||e[1]===id).map(([a,b,w,o])=>[a===id?b:a,w+" km",o?(a===id?"Satu arah keluar":"Satu arah masuk"):"Dua arah"]);
  $("#pop").innerHTML=`<h3>${id} / ${n.v}: ${n.nama}</h3>${n.foto?`<img src="${n.foto}" alt="${n.nama}">`:`<p class="ph">Foto: ${na}</p>`}<p>${id==="F"?"Desa di Kecamatan Pati, jalur Pati–Tayu":"Simpul wilayah "+n.nama}, Kabupaten Pati.${ROUNDABOUTS.includes(id)?" Bundaran (asumsi model).":""}<br>Koordinat: ${n.lat?n.lat+", "+n.lng:na}</p>${table(["Tetangga","Jarak","Status"],nb.map(r=>[r[0]+" "+N[r[0]].nama,r[1],r[2]]))}<button data-set="from" data-v="${id}">Jadikan Titik Asal</button><button data-set="to" data-v="${id}">Jadikan Titik Tujuan</button><a class="btn" target="_blank" href="${gmaps([id])}">Lihat di Google Maps</a><button data-close>Tutup</button>`;
  $("#pop").showModal();
}
function run(){
  const s=$("#from").value,t=$("#to").value,r=dijkstra(s),p=pathTo(r,t),all=allPaths(s,t),L=longestPath(s,t),alt=(all[1]||{}).path;
  const far=NODES.map(n=>n.id).filter(v=>r.d[v]<Infinity).sort((a,b)=>r.d[b]-r.d[a])[0],fp=pathTo(r,far);
  hl={short:p,long:L&&L.path,alt};
  const iter=table(["#","Aktif","Selesai","Pembaruan","Jarak sementara (sebelumnya)"],r.steps.map((x,i)=>[i+1,x.u,x.done.join(" "),x.up.join("<br>")||"–",NODES.filter(n=>x.d[n.id]<Infinity).map(n=>`${n.id}=${x.d[n.id]}(${x.prev[n.id]||"–"})`).join(", ")]));
  $("#rShort").innerHTML=card("Rute terpendek (Dijkstra)",p,"g")+(alt?card("Alternatif (lintasan terpendek kedua)",alt,"o"):"")+`<h3>Iterasi Dijkstra</h3>`+iter;
  $("#rLong").innerHTML=card(`A. Tujuan terjauh dari ${s}: ${far} ${N[far].nama} (Dijkstra)`,fp,"")+card("B. Lintasan sederhana terjauh (DFS backtracking)",L&&L.path,"r");
  const rows=[["Rute terpendek",p,"Dijkstra"],["Sederhana terjauh",L&&L.path,"DFS"],["Tujuan terjauh",fp,"Dijkstra"]];
  $("#rCmp").innerHTML=`<p>Asal <b>${s} ${N[s].nama}</b>, tujuan <b>${t} ${N[t].nama}</b></p>`+table(["Jenis","Lintasan","Jarak","Waktu","Simpul","Algoritma"],rows.map(([j,x,g])=>[j,x?x.join(" → "):"Rute tidak ditemukan",x?total(x)+" km":"–",x?time(x):"–",x?x.length:"–",g]))+(p?`<p>Selisih terjauh − terpendek: <b>${L.km-total(p)} km</b></p>`:"");
  const bf=bellmanFord(s)[t],max=all.length?all.at(-1).km:null;
  const st=ok=>`<b class="${ok?"yes":"no"}">${ok?"VALID":"TIDAK VALID"}</b>`;
  $("#rVer").innerHTML=table(["Uji","Status","Alasan"],[["Dijkstra vs Bellman-Ford",st(r.d[t]===bf),`Dijkstra ${r.d[t]} km, Bellman-Ford ${bf} km`],["DFS vs enumerasi",st((L?L.km:null)===max),`DFS ${L?L.km:"–"} km, maksimum ${all.length} lintasan: ${max??"–"} km`],["Jarak lapangan",'<b>BELUM DIVERIFIKASI</b>',"Bobot adalah estimasi model dari PowerPoint"]])+(p?`<p>Rekonstruksi mundur: ${[...p].reverse().join(" ← ")}<br>Jumlah bobot: ${p.slice(1).map((v,i)=>weight(p[i],v)).join(" + ")||0} = ${total(p)} km</p>`:"<p>Rute tidak ditemukan</p>")+iter;
  draw();
}
for(const id of["from","to"])$("#"+id).innerHTML=NODES.map(n=>`<option value="${n.id}">${n.id} - ${n.nama}</option>`).join("");
$("#from").value="F";$("#to").value="G";
$("#goS").onclick=()=>{run();location.hash="pendek"};$("#goL").onclick=()=>{run();location.hash="jauh"};$("#from").onchange=$("#to").onchange=run;
document.addEventListener("click",e=>{const g=e.target.closest(".node"),b=e.target.closest("button");if(g)popup(g.dataset.id);if(b?.dataset.set){$("#"+b.dataset.set).value=b.dataset.v;$("#pop").close();run()}if(b&&"close"in b.dataset)$("#pop").close()});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset?.id)popup(e.target.dataset.id)});
$("#zoom").oninput=e=>document.querySelectorAll(".graph svg").forEach(s=>s.style.width=e.target.value+"%");
function nav(){const h=location.hash.slice(1)||"beranda";document.querySelectorAll("section").forEach(s=>s.hidden=s.id!==h);if(h==="peta")geo()}
let map;
function geo(){const c=NODES.filter(n=>n.lat!=null);if(!c.length||!window.L)return;$("#map").hidden=false;$("#nomap").hidden=true;
  if(!map){map=L.map("map");L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap"}).addTo(map);map.fitBounds(c.map(n=>[n.lat,n.lng]));c.forEach(n=>L.marker([n.lat,n.lng]).addTo(map).bindTooltip(n.id+" "+n.nama).on("click",()=>popup(n.id)))}
  map.eachLayer(l=>{if(l.options.route)l.remove()});
  const line=(p,color,w,tip)=>{if(p&&p.every(v=>N[v].lat!=null))L.polyline(p.map(v=>[N[v].lat,N[v].lng]),{color,weight:w,route:1}).addTo(map).bindTooltip(tip)};
  EDGES.forEach(([a,b,w,o])=>line([a,b],o?"#64748b":"#2563eb",3,`${a}${o?" → ":" ↔ "}${b}: ${w} km`));line(hl.alt,"orange",5,"Alternatif");line(hl.long,"red",5,"Terjauh");line(hl.short,"green",6,"Terpendek")}
$("#rVal").innerHTML=table(["Pemeriksaan","Status"],validate().map(([n,ok])=>[n,`<b class="${ok?"yes":"no"}">${ok?"VALID":"TIDAK VALID"}</b>`]));
$("#rPpt").innerHTML=table(["Skenario PPT","Referensi","Hasil hitung","Status"],[["F→G","FG",2,"Terpendek"],["F→G alternatif (ruas F–G ditutup)","FEKG",29,"Alternatif"],["G→B","GFEDCB",27,"Terpendek"],["G→O","GMO",32,"Terpendek"]].map(([n,k,km,j])=>{let p;if(j==="Alternatif"){const x=allPaths("F","G").find(x=>!x.path.join("").startsWith("FG"));p=x.path}else p=pathTo(dijkstra(k[0]),k.at(-1));return[n,`${k.split("").join("→")}, ${km} km`,`${p.join("→")}, ${total(p)} km`,p.join("")===k&&total(p)===km?"Sesuai":"Berbeda"]}));
onhashchange=nav;run();nav();
