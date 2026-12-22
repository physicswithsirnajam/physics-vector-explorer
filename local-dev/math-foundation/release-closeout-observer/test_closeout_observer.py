import copy
import datetime as D
import unittest
from closeout_plan import *
from closeout_observer import LEGACY,WORKFLOWS,NONTERMINAL,two_read_plan

SOURCE="bce0c3332d903198c3c7ce99a6386de4e63fd155"
PIN="b55ad3bbecbef45791286fa9f855e7ba7fe64d4e7efa7bf4ae2df06b13abf8ae"
RUN=50596095131
BINDING=dict(source=SOURCE,inventory=PIN,run_id=RUN,attempt=1)
NOW=D.datetime.fromisoformat("2026-12-20T07:33:05+00:00")

def fixture():
    run=dict(id=RUN,workflow_id=WORKFLOW,repository=dict(id=REPO_ID,full_name=REPO),head_branch="main",
             head_sha=SOURCE,event="workflow_dispatch",status="completed",conclusion="success",run_attempt=1,
             path=WORKFLOWS[WORKFLOW],created_at="2026-12-20T07:23:08Z",updated_at="2026-12-20T07:31:50Z")
    return dict(captured_at="2026-12-20T07:33:01Z", main=dict(sha=SOURCE,protected=True),run=run,
                nonterminal={str(i):{s:dict(http=200,workflow_id=i,status=s,has_next=False,total_count=0,runs=[])
                            for s in NONTERMINAL} for i in WORKFLOWS},
                latest={str(WORKFLOW):{k:v for k,v in run.items()},
                        str(LEGACY):dict(id=123,workflow_id=LEGACY,path=WORKFLOWS[LEGACY],
                                         status="completed",updated_at="2026-12-20T06:00:00Z")},
                variables={INVENTORY:PIN,RECOVERED:PIN,SWITCH:"true"},
                variable_timestamps={x:"2026-12-20T07:21:00Z" for x in (INVENTORY,RECOVERED,SWITCH)})

class ProviderDouble:
    """Retains somebody else's potential writes; observer exposes no mutation hook."""
    def __init__(self):
        self.state=fixture()
        self.reads=0
    def snapshot(self):
        self.reads+=1
        out=copy.deepcopy(self.state)
        out["captured_at"]=f"2026-12-20T07:33:0{self.reads}Z"
        return out
    def evaluate(self,a,b):
        return two_read_plan(binding=BINDING,first=a,second=b,now=NOW)

class TestObserver(unittest.TestCase):
    def test_stable_is_advisory_only(self):
        p=ProviderDouble()
        answer=p.evaluate(p.snapshot(),p.snapshot())
        self.assertEqual(answer['disposition'],'manual_cleanup_candidate_only')
        self.assertFalse(answer['mutation_allowed'])
        self.assertEqual(p.state['variables'][SWITCH],'true')
    def test_interrupted_before_confirmation_never_mutates(self):
        p=ProviderDouble()
        first=p.snapshot()
        with self.assertRaises(ValueError):p.evaluate(first,first)
        self.assertEqual(p.state['variables'][SWITCH],'true')
        self.assertFalse(p.evaluate(p.snapshot(),p.snapshot())['mutation_allowed'])
    def test_provider_scope_and_pagination_ambiguity(self):
        for mutation in (lambda p:p.pop('waiting'),lambda p:p['queued'].update(has_next=True),
                         lambda p:p['pending'].update(http=403),lambda p:p['requested'].update(total_count=1)):
            with self.subTest(mutation=mutation):
                p=ProviderDouble(); a=p.snapshot();mutation(p.state['nonterminal'][str(LEGACY)])
                with self.assertRaises(ValueError):p.evaluate(a,p.snapshot())
    def test_workflow_race_blocks_both_workflows(self):
        for i in WORKFLOWS:
            for status in NONTERMINAL:
                with self.subTest(workflow=i,status=status):
                    p=ProviderDouble(); a=p.snapshot()
                    row=p.state['nonterminal'][str(i)][status]
                    row.update(total_count=1,runs=[dict(id=500,workflow_id=i,status=status)])
                    with self.assertRaises(ValueError):p.evaluate(a,p.snapshot())
    def test_activity_between_scans_even_when_terminal(self):
        p=ProviderDouble();a=p.snapshot()
        p.state['latest'][str(LEGACY)].update(id=124,updated_at="2026-12-20T07:33:01Z")
        with self.assertRaises(ValueError):p.evaluate(a,p.snapshot())
    def test_main_change_or_same_run_rerun_blocks(self):
        for mutation in (lambda s:s['main'].update(sha='2'*40), lambda s:s['run'].update(run_attempt=2)):
            with self.subTest(mutation=mutation):
                p=ProviderDouble();a=p.snapshot();mutation(p.state)
                with self.assertRaises(ValueError):p.evaluate(a,p.snapshot())
    def test_pin_rotation_and_true_aba_with_timestamp_change_block(self):
        for mutation in (lambda s:s['variables'].update({RECOVERED:'1'*64}),
                         lambda s:s['variable_timestamps'].update({SWITCH:"2026-12-20T07:33:01Z"})):
            with self.subTest(mutation=mutation):
                p=ProviderDouble();a=p.snapshot();mutation(p.state)
                with self.assertRaises(ValueError):p.evaluate(a,p.snapshot())
    def test_idempotent_readback_after_separate_owner_cleanup(self):
        p=ProviderDouble();p.state['variables'][SWITCH]='false'
        self.assertEqual(p.evaluate(p.snapshot(),p.snapshot()),dict(disposition='already_false',mutation_allowed=False))
    def test_post_observation_concurrent_write_not_claimed_safe(self):
        p=ProviderDouble()
        advisory=p.evaluate(p.snapshot(),p.snapshot())
        # A new dispatch could appear after the final read; nothing in the
        # provider-independent observer makes a later write atomic.
        p.state['nonterminal'][str(WORKFLOW)]['queued'].update(total_count=1,runs=[dict(id=999)])
        self.assertFalse(advisory['mutation_allowed'])
        self.assertEqual(p.state['variables'][SWITCH],'true')

if __name__=='__main__':unittest.main()
