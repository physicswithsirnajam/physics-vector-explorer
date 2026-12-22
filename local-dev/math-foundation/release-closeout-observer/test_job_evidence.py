import unittest
from job_evidence import check_steps

class JobEvidence(unittest.TestCase):
    def setUp(self):
        self.h='a'*40
        self.r=dict(id=1,head_sha=self.h,event='pull_request',run_attempt=2,conclusion='success')
        self.job=dict(id=9,run_id=1,head_sha=self.h,run_attempt=2,
                      steps=[dict(name='Math',number=1,conclusion='success'),dict(name='Print',number=2,conclusion='success')])
        self.j=dict(total_count=1,jobs=[self.job])

    def test_required_steps_and_no_release_authority(self):
        r=check_steps(self.h,self.r,self.j,['Math','Print'])
        self.assertTrue(r['step_contract_passed'])
        self.assertFalse(r['deployment_authorized'])

    def test_success_aggregate_cannot_hide_missing_ambiguous_or_skipped_step(self):
        for name,repeat,state in [('Other',False,'success'),('Print',True,'success'),('Print',False,'skipped')]:
            with self.subTest(name=name,repeat=repeat,state=state):
                rows=[dict(name=name,number=1,conclusion=state)]
                if repeat:rows+=rows
                self.job['steps']=rows
                self.assertFalse(check_steps(self.h,self.r,self.j,['Print'])['step_contract_passed'])

    def test_stale_attempt_and_truncation_fail(self):
        self.job['run_attempt']=1
        with self.assertRaises(ValueError):check_steps(self.h,self.r,self.j,['Math'])
        self.job['run_attempt']=2;self.j['total_count']=2
        with self.assertRaises(ValueError):check_steps(self.h,self.r,self.j,['Math'])
