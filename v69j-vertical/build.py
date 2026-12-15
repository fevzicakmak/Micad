from pathlib import Path
p=Path(__file__).parent
s=(p.parent/'v69j-convergence/index.html').read_text()
# Reuse existing FE response recovery, with a distinct Z-only entry point; leave XY path unchanged.
a=s.index('function run(a,axis,sign,input,count=10,method="RIGID_SHIFT")',s.index('const response69i=')); b=s.index('\nreturn {prepare',a)
run=s[a:b]; assert run.endswith('}') or run.rstrip().endswith('}')
run=run.replace('function run(a,axis,sign,input,count=10,method="RIGID_SHIFT")','function verticalResponse69j(a,input,count=10)')
start=run.index('let {p,m,els,r}=a;'); end=run.index('let pp=',start)
run=run[:start]+'''let {p,m,els,r}=a, axis='Z', sign=0, method='SEMI_CENTER';const F=Number.isFinite,need=(x,m)=>{if(!x)throw Error(m)},sum=a=>a.reduce((s,v)=>s+v,0),dot=(a,b)=>sum(a.map((v,i)=>v*b[i])),mv=(A,x)=>A.map(r=>dot(r,x)),sc=(a,k)=>a.map(v=>v*k),rel=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))/Math.max(1e-12,Math.hypot(...a),Math.hypot(...b)),locks=vertical69j.locks;let d=modal69e.prepare(r,m),e=sparse68tnSolve(d,count);for(let q of e.modes)q.massMotionVector=q.fullVector.slice();let v={d,e};'''+run[end:]
run=run.replace('spectrum68uh.parameters(input),k=axis===\'X\'?0:1','vertical69j.parameters(input.SDS,input.SD1),k=2').replace('spectrum68uh.ordinate(pp,q.periodS,axis)','{T:q.periodS,SaR:vertical69j.ordinate(pp,q.periodS),Ra:1}')
# Drop horizontal drift calculations completely (vertical deflection is a distinct quantity).
a=run.index('let groups=new Map();');b=run.index('\nreturn {...locks',a);run=run[:a]+run[b:]
run=run.replace("version:'0.69i'","version:'0.69j-vertical'").replace("scope:'Deneysel azaltılmış spektrum; fiziksel deplasmanlardan elastik çubuk uç ve kabuk Gauss bileşkeleri. CQC eşzamanlı değildir. Kat adayları geometrik uç eşleşmesi; atalet bileşkesi gerçek taban kesmesi değildir. Tasarım kilitli.'","scope:'Global düşük frekanslı düşey mod deneyi; yerel TBDY 4.4.3.1 çözümü veya tasarım sonucu değildir. CQC eşzamanlı değildir.'")
assert 'pp[axis]' not in run and 'vertical69j.ordinate' in run
(p/'generated-response.js').write_text(run+'\n')
a='return panelConvergence69j(parent)';assert s.count(a)==1;s=s.replace(a,'panelConvergence69j(parent);return panelVertical69j(parent)');i=s.rindex('</script>');(p/'index.html').write_text(s[:i]+'\n'+(p/'module.js').read_text()+'\n'+run+'\n'+s[i:])
