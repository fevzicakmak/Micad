from pathlib import Path
p=Path(__file__).parent
s=(p.parent/'v69j-topology/index.html').read_text(); a='return panelTopology69j(parent)';assert s.count(a)==1
s=s.replace(a,'panelTopology69j(parent);return panelUpperScale69j(parent)');i=s.rindex('</script>');(p/'index.html').write_text(s[:i]+'\n'+(p/'module.js').read_text()+'\n'+s[i:])
