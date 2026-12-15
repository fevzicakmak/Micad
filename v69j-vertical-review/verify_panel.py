from pathlib import Path
import json
for name in ('R1','L1','R5','Long'):
    result=json.loads(Path(__file__).with_name(f'active-{name}.json').read_text())
    e=result["expansion"]
    review=result["review"]
    assert review["status"]=="REVIEW_REQUIRED" and review["expansionStatus"]==e["status"]
    assert review["combination"]["rows"]==[] and review["combination"]["status"]=="BLOCKED"
    assert all(review[k] is False for k in ("designAllowed","combinationTransferAllowed","localAdequacyConfirmed"))
    frames=[m for m in review["members"] if m["status"]!="NOT_FRAME"]
    assert frames and all(len(m["metrics"])==(6 if name in ("Long","R1") else 0) for m in frames)
    assert not e["designAllowed"] and not e["localAdequacyConfirmed"]
    if name in ("R1","Long"):
        assert e["status"]=="LIMIT_REACHED" and e["computed"]==48
        assert 10<=e["baseline"]<e["end"]<48 and e["openFrom"]==e["end"]+1
        assert e["rows"] and e["stations"]>0
    else:
        assert e["status"]=="OFF"
    cl=result["clusters"]
    assert cl["status"]=="TRUNCATED" and cl["stations"]>0 and not cl["designAllowed"]
    assert cl["groups"][-1]["end"]==10 and not cl["groups"][-1]["boundaryKnown"]
    p=result["partition"]
    assert p["designAllowed"] is False and len(p["systems"])==result["systems"]
    for s in p["systems"]:
        assert s["local"]["parts"]+s["external"]["parts"]==result["parts"]
        assert abs(s["local"]["massT"]+s["external"]["massT"]-result["massT"])<1e-8
        assert max(s["errors"].values())<1e-7
    c=result["condensation"]
    assert not c["designAllowed"] and not c["skipped"]
    assert c["status"]==("CHECKED" if name=="Long" else "NO_CANDIDATE")
    assert len(c["systems"])==result["systems"]
    for s in c["systems"]:
        assert max(s["errors"].values())<1e-7
        assert s["coverage"]["globalMassChecked"] and not s["coverage"]["adequacyConfirmed"]
        assert len(s["coverage"]["modes"])==10
        assert s["coverage"]["bound"]["residual"]<1e-8
        damp=s["damped"]
        assert damp["status"]=="DIAGNOSTIC" and not damp["designAllowed"]
        assert len(damp["cases"])==8 and not damp["localAdequacyConfirmed"]
        for case in damp["cases"]:
            assert case["status"]=="CHECKED" and case["residual"]<1e-6
            assert "parts" not in case
        adaptive=s["adaptive"]
        assert not adaptive["designAllowed"] and not adaptive["localAdequacyConfirmed"]
        assert adaptive["status"]=="BLOCKED" and adaptive["selectedCount"] is None
        cases=adaptive["steps"][0]["cases"]
        assert [case["status"] for case in cases]==["CHECKED","CHECKED","BLOCKED"]
        assert all(case["error"]<0.01 for case in cases[:2])
        assert cases[2]["hz"]==2 and cases[2]["reason"]
        st=s["stations"]
        assert st["status"]=="DIAGNOSTIC" and not st["designAllowed"]
        assert st["residual"]<1e-6 and st["count"]==10 and st["parts"]>0
        assert len(st["components"])==6
        r=s["ritz"]
        assert not r["localAdequacyConfirmed"] and not r["designAllowed"]
        assert r["status"]=="UNRESOLVED"
        assert [v["count"] for v in r["steps"]]==[8,16,32]
        for v in r["steps"]:
            assert 0<=v["resolvedRatio"]<=v["constrainedRatio"]<=1.00001
            assert v["unresolved"]==sum(m["residual"]>=1e-6 for m in v["modes"])
        assert 0<s["coverage"]["constrainedRatio"]<=1.00001
        assert [x["hz"] for x in s["cases"]]==[0,0.5]
        assert all(x["status"]=="CHECKED" and x["residual"]<1e-6 for x in s["cases"])
    data=result['impedance']
    assert result['locked'] and result['panelInvalidation'] and result['unchanged']
    assert not data['skipped']
    assert len(data['systems'])==result['systems']==(2 if name=='Long' else 0)
    for item in data['systems']:
        assert [x['hz'] for x in item['cases']]==[0,0.5]
        for case in item['cases']:
            assert case['status']=='CONDENSED' and case['exteriorCount']>0 and case['residual']<1e-6
print('4 panel checks passed')
