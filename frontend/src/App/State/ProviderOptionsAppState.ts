import { Error } from 'App/State/AppSectionState';
import { AnyObject } from 'typings/dynamic';

export interface ProviderOptions {
  items: AnyObject[];
  isFetching: boolean;
  isPopulated: boolean;
  error: Error | boolean | null;
}

// Options are stored per section, for example `devices`
type ProviderOptionsAppState = Record<string, ProviderOptions>;

export default ProviderOptionsAppState;
