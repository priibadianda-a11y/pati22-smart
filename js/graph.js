// [kode,nama,x,y] : posisi skematis slide 8. lat/lng/foto null = belum diverifikasi.
const NODES=[["A","Dukuhseti",1231,213],["B","Tayu",1103,269],["C","Margoyoso",944,325],["D","Trangkil",1215,369],["E","Wedarijaksa",1215,464],["F","Desa Kutoharjo",1079,464],["G","Pati (Kota)",944,531],["H","Margorejo",761,531],["I","Gembong",657,408],["J","Tlogowungu",840,408],["K","Juwana",1167,570],["L","Batangan",1215,664],["M","Gabus",904,642],["N","Kayen",721,703],["O","Sukolilo",1023,720]]
.map(([id,nama,x,y])=>({id,nama,x,y,v:"v"+(id.charCodeAt(0)-64),lat:null,lng:null,foto:null}));
// [asal,tujuan,km,satuArah]
const EDGES=[["A","B",14],["B","C",6],["C","D",8],["D","E",5],["E","F",6],["F","G",2],["G","H",5],["E","K",12],["G","K",11],["G","M",14],["M","O",18],["N","O",12],
["I","C",13,1],["J","I",9,1],["I","H",12,1],["H","J",11,1],["G","J",17,1],["K","L",12,1],["L","M",15,1],["M","N",11,1]];
const ROUNDABOUTS=["H","G","K","M"];
const ADJ=Object.fromEntries(NODES.map(n=>[n.id,[]]));
EDGES.forEach(([a,b,w,o])=>{ADJ[a].push([b,w]);if(!o)ADJ[b].push([a,w])});
const weight=(a,b)=>(ADJ[a].find(e=>e[0]===b)||[])[1];
const total=p=>p.slice(1).reduce((s,v,i)=>s+weight(p[i],v),0);
