import unittest
from exact_dummy_review import (BOT_ID,BOT_LOGIN,OWNER_ID,ENVIRONMENT,
                                binding,exact_review,verify_distinct_dispatch)

SOURCE = "b"*40
CONTEXT = {
    "GITHUB_RUN_ID":"89","GITHUB_RUN_ATTEMPT":"1","GITHUB_REF":"refs/heads/main",
    "GITHUB_SHA":SOURCE,"GITHUB_ACTOR_ID":str(BOT_ID),
    "SYNTHETIC_ONLY":"exact-dummy-owner-gate-v1","LAUNCHER_SOURCE":SOURCE,
}
ACTOR = {"id":BOT_ID,"login":BOT_LOGIN,"type":"Bot"}
RUN = {"actor":ACTOR,"triggering_actor":ACTOR}
ENV = 24


class ExactDummyReviewTests(unittest.TestCase):
    def test_bound_distinct_actor_review(self):
        verify_distinct_dispatch(CONTEXT,RUN)
        value=binding(CONTEXT,ENV)
        exact_review([dict(state="approved",user=dict(id=OWNER_ID),
                           environments=[dict(id=ENV,name=ENVIRONMENT)], comment=value)],ENV,value)

    def test_actor_separation(self):
        owner=ACTOR | {"id":OWNER_ID}
        for run in ({},RUN | {"actor":owner},RUN | {"triggering_actor":owner},
                    RUN | {"actor":ACTOR | {"type":"User"}}):
            with self.subTest(run=run),self.assertRaises(ValueError):
                verify_distinct_dispatch(CONTEXT,run)
        for key,value in {"GITHUB_ACTOR_ID":str(OWNER_ID),"LAUNCHER_SOURCE":"a"*40,
                          "SYNTHETIC_ONLY":"production"}.items():
            with self.subTest(field=key),self.assertRaises(ValueError):
                verify_distinct_dispatch(CONTEXT | {key:value},RUN)

    def test_run_attempt_source_and_environment_comment_binding(self):
        expected=binding(CONTEXT,ENV)
        kwargs=dict(state="approved",user=dict(id=OWNER_ID),
                    environments=[dict(id=ENV,name=ENVIRONMENT)])
        for key,value in {"GITHUB_RUN_ID":"91","GITHUB_RUN_ATTEMPT":"2",
                          "GITHUB_REF":"refs/heads/other","GITHUB_SHA":"a"*40}.items():
            with self.subTest(field=key),self.assertRaises(ValueError):
                wrong=binding(CONTEXT | {key:value},ENV)
                exact_review([kwargs | {"comment":wrong}],ENV,expected)
        with self.assertRaises(ValueError):
            exact_review([kwargs | {"comment":binding(CONTEXT,ENV+1)}],ENV,expected)
        with self.assertRaises(ValueError):
            exact_review([kwargs | {"user":dict(id=BOT_ID),"comment":expected}],ENV,expected)
        with self.assertRaises(ValueError):
            exact_review([],ENV,expected)

if __name__=="__main__":
    unittest.main()
