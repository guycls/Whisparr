import AppState from 'App/State/AppState';
import { ThunkDispatch } from 'typings/dynamic';

type GetState = () => AppState;
// The payload and the result differ per action
/* eslint-disable @typescript-eslint/no-explicit-any */
type Thunk = (getState: GetState, payload: any, dispatch: ThunkDispatch) => any;
/* eslint-enable @typescript-eslint/no-explicit-any */

const thunks: Record<string, Thunk> = {};

function identity<T, TResult>(payload: T): TResult {
  return payload as unknown as TResult;
}

export function createThunk(
  type: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  identityFunction: (payload: any) => unknown = identity
) {
  return function <T>(payload?: T) {
    return function (dispatch: ThunkDispatch, getState: GetState) {
      const thunk = thunks[type];

      if (thunk) {
        const finalPayload = payload ?? {};

        return thunk(getState, identityFunction(finalPayload), dispatch);
      }

      throw Error(`Thunk handler has not been registered for ${type}`);
    };
  };
}

export function handleThunks(handlers: Record<string, Thunk>) {
  const types = Object.keys(handlers);

  types.forEach((type) => {
    thunks[type] = handlers[type];
  });
}
