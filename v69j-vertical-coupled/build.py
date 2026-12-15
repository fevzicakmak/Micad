from pathlib import Path
p=Path(__file__).parent
s=(p.parent/'v69j-vertical-local/index.html').read_text()
a='return panelVerticalLocal69j(parent)'; assert s.count(a)==1
s=s.replace(a,'panelVerticalLocal69j(parent);return panelVerticalCoupled69j(parent)')
i=s.rindex('</script>');(p/'index.html').write_text(s[:i]+'\n'+(p/'module.js').read_text()+'\n'+s[i:])
