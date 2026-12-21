// DFS + backtracking
function longestPath(s,t){
  let best=null,max=-1;const p=[s],seen=new Set(p);
  (function dfs(u,sum){
    if(u===t){if(sum>max){max=sum;best=[...p]}return}
    for(const[v,w]of ADJ[u])if(!seen.has(v)){seen.add(v);p.push(v);dfs(v,sum+w);p.pop();seen.delete(v)}
  })(s,0);
  return best&&{path:best,km:max};
}
// Pembanding independen: enumerasi iteratif, urut dari jarak terkecil
function allPaths(s,t){
  const stack=[[s]],out=[];
  while(stack.length){const p=stack.pop(),u=p[p.length-1];
    if(u===t){out.push({path:p,km:total(p)});continue}
    for(const[v]of ADJ[u])if(!p.includes(v))stack.push([...p,v])}
  return out.sort((a,b)=>a.km-b.km);
}
