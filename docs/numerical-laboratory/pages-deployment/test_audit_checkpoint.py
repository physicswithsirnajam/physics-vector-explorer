from audit_checkpoint import eligible,read_checkpoint,run_batch,scope
import datetime as dt,pathlib,tempfile,json
now=dt.datetime.now(dt.timezone.utc)
age=lambda min:(now-dt.timedelta(minutes=min)).isoformat()
a=('a'*40,'b'*64,'c'*64,'https://example.invalid/')
root=scope(*a,'123456',age(180))
targets=eligible({'one.html':(2,'d'*64),'two.html':(3,'e'*64)},{'held'})
rows,missing,n=run_batch(targets,{},lambda p,_:p=='one.html',2)
assert set(missing)=={'two.html','held'} and n==3
with tempfile.TemporaryDirectory() as d:
 f=pathlib.Path(d)/'prior.json'
 def put(**kw): f.write_text(json.dumps(dict(version=2,scope=root,passed=rows)|kw))
 put(); checked=read_checkpoint(f,root,targets); calls=[]
 def probe(p,_):calls.append(p);return True
 all_rows,missing,n=run_batch(targets,checked,probe,2)
 assert set(calls)=={'two.html','held'} and not missing and n==2 and len(all_rows)==3
 for bad in [dict(version=1),dict(scope=scope(*a,'123457',age(180))),
             dict(scope=scope(*a,'123456',age(178))),
             dict(passed={'held':dict(expected=None,status=200,checkedAt=age(5))}),
             dict(passed={'unknown':dict(expected=None,status=404,checkedAt=age(5))}),
             dict(passed={'one.html':dict(expected=[99,'d'*64],status=200,checkedAt=age(5))}),
             *[dict(passed={'one.html':dict(rows['one.html'],checkedAt=age(m))}) for m in (181,-2)]]:
    put(**bad)
    try:read_checkpoint(f,root,targets)
    except ValueError:pass
    else:raise AssertionError('Untrusted rows accepted')
 put(passed={'one.html':dict(rows['one.html'],checkedAt=age(121))})
 assert read_checkpoint(f,root,targets)=={}
 assert run_batch(targets,read_checkpoint(f,root,targets),probe,1)[2]==3
print('PASS: same-run partial resume; rejects unsigned-scope mismatches and altered, future or predeployment rows; aged rows are fetched again.')
