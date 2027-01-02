// PROPOSED REVIEW-ONLY exact production public connection metadata; never stage without authorization.
// Reuses existing public app configuration and existing registered website site key.
// No credential, payload, grant, account, or fallback configuration.
import {firebaseConfig} from '../portal/firebase-config.js';
export default Object.freeze({
  origin:'https://physicswithsirnajam.github.io',
  firebaseConfig:Object.freeze({...firebaseConfig}),
  appCheckSiteKey:'6Lfx8SwuAAAAAIESGwxZpU5R6qNfK3tHb2sFvHNf',
  resources:Object.freeze(["unit11-1-first10","unit09-10-approved-eight","unit11-2-reviewed-ten","unit12-1-reviewed-ten","unit13-1-reviewed-eight","unit14-1-reviewed-three","unit12-2-reviewed-eight","unit13-2-reviewed-six","unit14-2-reviewed-three","unit11-3-reviewed-sixteen","units03-06-11to14-reviewed-thirty-nine","units11to14-reviewed-thirty-four","units11to14-reviewed-fifty-four","unit11-reviewed-seventy-one-a","unit11-reviewed-seventy-one-b","unit11-reviewed-seventy-one-c","units12-14-reviewed-sixty-two"])
});
