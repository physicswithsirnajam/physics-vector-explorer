// Reuse the merged, fixed-resource provider. Never create a second auth app.
import {configuredFor,read as readResource,observe as observeResource} from './protected-unit11-provider.mjs';
const RESOURCE='unit09-10-approved-eight';
export const configured=configuredFor(RESOURCE);
export const read=()=>readResource(RESOURCE);
export const observe=onChange=>observeResource(onChange,RESOURCE);
