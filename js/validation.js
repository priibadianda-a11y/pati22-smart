function validate(){
  const ids=NODES.map(n=>n.id),all=[];
  ids.forEach(s=>{const r=dijkstra(s),bf=bellmanFord(s);ids.forEach(t=>all.push({s,t,r,bf,p:pathTo(r,t),l:longestPath(s,t)}))});
  const ok=p=>p.every((v,i)=>!i||weight(p[i-1],v)>0);
  return[["Jumlah simpul tepat 15",ids.length===15],["Jumlah sisi tepat 20",EDGES.length===20],
  ["Semua bobot positif",EDGES.every(e=>e[2]>0)],
  ["Tidak ada sisi duplikat",new Set(EDGES.map(e=>[e[0],e[1]].sort().join())).size===EDGES.length],
  ["Tidak ada simpul tak dikenal",EDGES.every(e=>ids.includes(e[0])&&ids.includes(e[1]))],
  ["12 dua arah, 8 satu arah, sesuai model",EDGES.filter(e=>e[3]).length===8&&EDGES.every(([a,b,w,o])=>weight(a,b)===w&&(o?weight(b,a)===undefined:weight(b,a)===w))],
  ["Semua lintasan terhubung searah",all.every(x=>(!x.p||ok(x.p))&&(!x.l||ok(x.l.path)))],
  ["Total jarak = jumlah bobot",all.every(x=>(!x.p||total(x.p)===x.r.d[x.t])&&(!x.l||total(x.l.path)===x.l.km))],
  ["Rute terjauh tanpa simpul berulang",all.every(x=>!x.l||new Set(x.l.path).size===x.l.path.length)],
  ["Dijkstra = Bellman-Ford (225 pasangan)",all.every(x=>x.r.d[x.t]===x.bf[x.t])]];
}
