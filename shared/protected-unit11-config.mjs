// PROPOSED REVIEW-ONLY exact production public connection metadata; never stage without authorization.
// Reuses existing public app configuration and existing registered website site key.
// No credential, payload, grant, account, or fallback configuration.
import {firebaseConfig} from '../portal/firebase-config.js';
export default Object.freeze({
  origin:'https://physicswithsirnajam.github.io',
  firebaseConfig:Object.freeze({...firebaseConfig}),
  appCheckSiteKey:'6Lfx8SwuAAAAAIESGwxZpU5R6qNfK3tHb2sFvHNf',
  resources:Object.freeze(['unit11-1-first10','unit09-10-approved-eight'])
});
