import AppState from 'App/State/AppState';
import { AnyObject, SectionThunkAction, ThunkDispatch } from 'typings/dynamic';
import { set } from '../baseActions';

function createSetServerSideCollectionFilterHandler(
  section: string,
  fetchHandler: SectionThunkAction
) {
  return function (
    _getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    dispatch(set({ section, ...payload }));
    dispatch(fetchHandler({ page: 1 }));
  };
}

export default createSetServerSideCollectionFilterHandler;
