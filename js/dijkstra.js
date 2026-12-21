function dijkstra(s){
  const d={},prev={},done=[],steps=[];NODES.forEach(n=>d[n.id]=Infinity);d[s]=0;
  for(;;){
    const u=NODES.map(n=>n.id).filter(v=>!done.includes(v)&&d[v]<Infinity).sort((a,b)=>d[a]-d[b])[0];
    if(!u)break;done.push(u);const up=[];
    for(const[v,w]of ADJ[u])if(!done.includes(v)&&d[u]+w<d[v]){up.push(`${v}: ${d[v]===Infinity?"∞":d[v]} → ${d[u]}+${w}=${d[u]+w}`);d[v]=d[u]+w;prev[v]=u}
    steps.push({u,done:[...done],up,d:{...d},prev:{...prev}});
  }
  return{d,prev,steps};
}
function pathTo(r,t){if(r.d[t]===Infinity)return null;const p=[t];while(r.prev[p[0]])p.unshift(r.prev[p[0]]);return p}
function bellmanFord(s){
  const d={};NODES.forEach(n=>d[n.id]=Infinity);d[s]=0;
  for(let i=1;i<NODES.length;i++)for(const u in ADJ)for(const[v,w]of ADJ[u])d[v]=Math.min(d[v],d[u]+w);
  return d;
}
