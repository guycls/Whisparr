import { Error } from 'App/State/AppSectionState';
import { AnyObject } from 'typings/dynamic';

interface OAuthAppState {
  authorizing: boolean;
  result: AnyObject | null;
  error: Error | null;
}

export default OAuthAppState;
