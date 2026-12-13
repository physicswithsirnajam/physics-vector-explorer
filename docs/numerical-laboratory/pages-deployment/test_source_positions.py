"""Keyless synthetic regression tests for source-position release accounting."""
import copy
import unittest
from stage import validate_source_positions

def make():
    row={"position":"AS01.1","sourceId":"PHYS11-U03-AS01","kind":"assignment",
         "activityId":"lab-numbered","status":"selected_for_reviewed_release",
         "academicStatus":"approved_exact_selection","rightsStatus":"cleared_exact_selection",
         "approvalEvidence":"synthetic fixture"}
    register={"schema":"psn-lab-source-position-register-v1","units":[
        {"unit":3,"liveCount":0,"numberedPositions":[row,{**row,"position":"AS01.2"}],
         "liveIndependentOriginalIds":[],"selectedIndependentOriginalIds":["lab-original"]}]}
    records=[{"id":"lab-numbered","unit":"Unit 3","kind":"assignment","source":{"type":"original_nbf_textbook","id":"PHYS11-U03-AS01"}},
        {"id":"lab-original","unit":"Unit 3","kind":"exercise","source":{"type":"independent_original_practice","id":"original-fixture"}}]
    return register,records

class SourcePositionTests(unittest.TestCase):
    def test_subparts_share_one_selected_activity(self):
        validate_source_positions(*make())
    def test_held_is_not_selectable(self):
        register,records=make()
        for row in register["units"][0]["numberedPositions"]: row["status"]="held_rights"
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_rights_are_required_for_new_numbered_selection(self):
        register,records=make()
        register["units"][0]["numberedPositions"][0]["rightsStatus"]="held"
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_academic_decision_required(self):
        register,records=make()
        register["units"][0]["numberedPositions"][0]["academicStatus"]="pending"
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_source_identity_mismatch_rejected(self):
        register,records=make()
        records[0]["source"]["id"]="different"
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_duplicate_position_rejected(self):
        register,records=make()
        register["units"][0]["numberedPositions"][1]["position"]="AS01.1"
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_original_cannot_be_counted_as_numbered(self):
        register,records=make()
        register["units"][0]["selectedIndependentOriginalIds"].append("lab-numbered")
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_selected_is_not_deployed(self):
        register,records=make()
        register["units"][0]["liveCount"]=2
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_inconsistent_shared_source_rejected(self):
        register,records=make()
        register["units"][0]["numberedPositions"][1]["sourceId"]="different"
        with self.assertRaises(ValueError): validate_source_positions(register,records)
    def test_duplicate_selected_activity_rejected(self):
        register,records=make()
        with self.assertRaises(ValueError): validate_source_positions(register,records+[copy.deepcopy(records[0])])

if __name__=="__main__":
    unittest.main()
