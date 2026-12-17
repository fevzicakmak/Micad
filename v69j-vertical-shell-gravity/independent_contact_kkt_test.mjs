// Test-only dense KKT: independent pivoted elimination and analytical corner mass integrals.
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
if(start<0||end<6)throw Error('worker definition');
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
function referenceKKT(a,F,cells){
 const n=a.dofCount,m=a.constraints.length,N=n+m;if(N>2200)throw Error('reference size');
 const K=Array.from({length:n},()=>new Float64Array(n)),C=a.constraints.map(r=>r.terms.map(t=>[t.dof-1,t.coef]));
 for(const [i,j,v] of a.upper){K[i-1][j-1]+=v;if(i!==j)K[j-1][i-1]+=v}
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),max=a=>a.reduce((s,x)=>Math.max(s,Math.abs(x)),0);
 const geom=cells.map(c=>{const p=c.xyzM;return {...c,ids:c.dofs.map(d=>d-1),area:Math.abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]))/2}});
 const E=[[1,0,0],[0,1,0],[0,0,1]];
 function local(c,d,full){
  const M=Array.from({length:3},()=>new Float64Array(3)),pos=[0,1,2].filter(i=>d[i]>0),neg=[0,1,2].filter(i=>d[i]<=0);
  const mass=(b,ar,sgn)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)M[i][j]+=sgn*c.ks*ar*(b.reduce((s,v)=>s+v[i],0)*b.reduce((s,v)=>s+v[j],0)+b.reduce((s,v)=>s+v[i]*v[j],0))/12};
  if(full||pos.length===3)mass(E,c.area,1);
  else if(pos.length){const lone=pos.length===1?pos[0]:neg[0],others=pos.length===1?neg:pos,t=others.map(j=>d[lone]/(d[lone]-d[j]));
   if(pos.length===2)mass(E,c.area,1);
   mass([E[lone],...others.map((j,k)=>E[lone].map((v,i)=>v*(1-t[k])+E[j][i]*t[k]))],c.area*t[0]*t[1],pos.length===1?1:-1)}
  return M;
 }
 function state(u,full=false,build=false){
  const H=build?K.map(r=>r.slice()):null,R=new Float64Array(n);let energy=0;
  for(const c of geom){const d=c.ids.map(i=>-u[i]),M=local(c,d,full),f=M.map(row=>dot(row,d));energy+=dot(d,f)/2;
   for(let i=0;i<3;i++){R[c.ids[i]]+=f[i];if(build)for(let j=0;j<3;j++)H[c.ids[i]][c.ids[j]]+=M[i][j]}}
  const Ku=K.map(row=>dot(row,u)),grad=Float64Array.from(Ku,(v,i)=>v-R[i]-F[i]);return {H,R,grad,energy:energy+dot(u,Ku)/2-dot(u,F)};
 }
 const H0=state(new Float64Array(n),true,true).H,D=Float64Array.from(H0,(r,i)=>r[i]>0?1/Math.sqrt(r[i]):1),S=C.map(row=>1/Math.hypot(...row.map(([i,v])=>v*D[i])));
 function solve(H,rhs){
  const A=Array.from({length:N},()=>new Float64Array(N+1));
  for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]=H[i][j]*D[i]*D[j];A[i][N]=rhs[i]*D[i]}
  for(let k=0;k<m;k++)for(const [i,v] of C[k])A[i][n+k]=A[n+k][i]=v*D[i]*S[k];
  for(let k=0;k<N;k++){let p=k;for(let i=k+1;i<N;i++)if(Math.abs(A[i][k])>Math.abs(A[p][k]))p=i;
   if(Math.abs(A[p][k])<1e-14)throw Error('reference singular pivot '+k);
   [A[k],A[p]]=[A[p],A[k]];const row=A[k],pivot=row[k];
   for(let i=k+1;i<N;i++){const ri=A[i],f=ri[k]/pivot;if(f===0)continue;ri[k]=0;for(let j=k+1;j<=N;j++)ri[j]-=f*row[j]}}
  const x=new Float64Array(N);for(let i=N-1;i>=0;i--){let v=A[i][N];for(let j=i+1;j<N;j++)v-=A[i][j]*x[j];x[i]=v/A[i][i]}
  return {u:Float64Array.from(D,(v,i)=>x[i]*v),lambda:C.map((_,i)=>x[n+i]*S[i])};
 }
 let v=solve(H0,F),iterations=0;
 for(;iterations<30;iterations++){
  const st=state(v.u,false,true),w=solve(st.H,F),dx=w.u.map((x,i)=>x-v.u[i]);
  if(max(dx)<=1e-11*Math.max(1e-3,max(v.u))){v=w;break}
  let step=1;const slope=dot(st.grad,dx);let accepted=false;
  for(let k=0;k<30;k++,step/=2){const u=v.u.map((x,i)=>x+step*dx[i]);if(state(u).energy<=st.energy+1e-4*step*slope+1e-12){v={u,lambda:w.lambda};accepted=true;break}}
  if(!accepted)throw Error('reference line search');
 }
 if(iterations===30)throw Error('reference iteration limit');
 const st=state(v.u),reaction=new Float64Array(n);
 for(let k=0;k<m;k++)for(const [i,b] of C[k])reaction[i]-=b*v.lambda[k];
 const residual=max(st.grad.map((x,i)=>x-reaction[i]))/Math.max(1,max(F),max(reaction)),constraint=max(C.map(row=>row.reduce((s,[i,b])=>s+b*v.u[i],0)));
 if(residual>1e-7||constraint>1e-9)throw Error('reference equilibrium '+residual);
 return {u:Array.from(v.u),reaction:Array.from(reaction),contact:Array.from(st.R),iterations,residual,constraint};
}
const body="return (()=>{const rows=[];for(const side of [0,2]){M=validateProject(reference68a.project('R1'));fi=0;const input=staticGravityAssembly69j.template();input.static=reference68a.inputs();input.classes={};for(const e of input.static.elements){const key=e.key.split(':').slice(2).join(':'),el=M.floors.flatMap(f=>f.e).find(v=>v.id===key);input.classes[e.key]=({Kolon:'column',Kiriş:'beam',Döşeme:'slab',Perde:'wall',Temel:'raft'})[el.type];e.q=0}Object.assign(input,{confirm:true,source:'Independent KKT regression'});input.static.elements.filter(e=>input.classes[e.key]==='beam')[side].q=300;const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),springs=new Map(a.r.vertical.map(s=>[s.dof,s])),cells=p.els.filter(e=>a.r.classes[e.element]==='raft').map(e=>({dofs:[e.dofs[2],e.dofs[8],e.dofs[14]],xyzM:e.xyz.map(v=>v.map(x=>x/100)),ks:springs.get(e.dofs[2]).k/springs.get(e.dofs[2]).area}));for(const q of side===0?[0,1]:[1]){const F=p.m.F.G.map((v,i)=>v+q*p.m.F.Q[i]),sys={dofCount:p.m.n,upper:p.m.upper,constraints:p.m.rows},v=activeGravity69j.solveContinuousRaft(input,1,q),b=referenceKKT(sys,F,cells),delta=(x,y)=>Math.max(...x.map((z,i)=>Math.abs(z-y[i])));const ledger=sections68tc.ledger({...a.r,n:p.m.n},p.els,{...a.source,G:p.m.F.G,Q:p.m.F.Q}),loads=new Map(ledger.frames.map(l=>[l.id,l])),frames=new Map(v.actions.frames.map(f=>[f.id,f])),shells=new Map(v.actions.shells.map(f=>[f.id,f])),mul=(A,x)=>A.map(row=>row.reduce((s,k,i)=>s+k*x[i],0));let frameError=0,shellError=0;for(const e of p.els){const u=e.dofs.map(d=>b.u[d-1]);if(e.kind==='frame'){const l=loads.get(e.id),global=mul(e.Kglobal,u).map((v,i)=>v-l.G[i]-q*l.Q[i]),local=Array.from({length:4},(_,i)=>mul(e.axes,global.slice(i*3,i*3+3))).flat(),f=frames.get(e.id);frameError=Math.max(frameError,delta(local.slice(0,6).map(x=>-x),f.I),delta(local.slice(6),f.J))}else{const op=memTri(e.xyz,e.tCm,e.E,e.nu,e.effective.slice(0,2)),t=dkmtTri(e.xyz,e.tCm,e.E,e.nu,e.effective.slice(2)),A=[op.axes.u,op.axes.v,op.axes.normal],tr=[],rot=[];for(let i=0;i<3;i++){const d=mul(A,u.slice(i*6,i*6+3)),rr=mul(A,u.slice(i*6+3,i*6+6));tr.push(d[0],d[1]);rot.push(d[2],-rr[1],rr[0])}const N=mul(op.D,mul(op.B,tr)).map(x=>x*op.thicknessM);for(let j=0;j<3;j++){const val=[...N,...mul(t.bendingD,mul(t.curvatureBAtGauss[j],rot)),...mul(t.shearBAtGauss[j],rot).map(x=>x*t.shearS)];shellError=Math.max(shellError,delta(val,shells.get(e.id).stations[j].values))}}}if(frameError>1e-5||shellError>1e-5)throw Error('action comparison '+frameError+' '+shellError);const row={frameError,shellError,side,q,dofs:v.dofs,iterations:b.iterations,displacement:delta(v.displacements,b.u),contact:delta(v.contactReaction,b.contact),constraint:delta(v.actions.constraintReactions,b.reaction),residual:b.residual};if(row.displacement>1e-9||row.contact>1e-5||row.constraint>1e-5)throw Error(JSON.stringify(row));rows.push(row)}}return rows})();";
console.log(JSON.stringify(new Function('self','postMessage',worker+'\n'+read('./live_gravity.js')+'\n'+read('./active_gravity.js')+'\n'+referenceKKT.toString()+'\n'+body)({},()=>{}),null,2));
