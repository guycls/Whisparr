import { AnyAction } from 'redux';
import { ThunkDispatch as ReduxThunkDispatch } from 'redux-thunk';
import AppState from 'App/State/AppState';

// For data whose shape is only known at runtime, such as provider settings and
// the store sections handled by the generic reducers. Prefer a specific type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyObject = Record<string, any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyFunction = (...args: any[]) => any;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyValue = any;

export type ThunkDispatch = ReduxThunkDispatch<AppState, undefined, AnyAction>;

// Handles a thunk for one store section
export type SectionThunk = (
  getState: () => AppState,
  payload: AnyObject,
  dispatch: ThunkDispatch
) => unknown;

// Creates the thunk action that reloads a store section
export type SectionThunkAction = (
  payload?: AnyObject
) => (dispatch: ThunkDispatch, getState: () => AppState) => unknown;

// Adds request parameters before a server side collection is loaded
export type FetchDataAugmenter = (
  getState: () => AppState,
  payload: AnyObject,
  data: AnyObject
) => void;
