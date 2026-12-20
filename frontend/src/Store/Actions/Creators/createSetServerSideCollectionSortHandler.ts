import AppState from 'App/State/AppState';
import { sortDirections } from 'Helpers/Props';
import { AnyObject, SectionThunkAction, ThunkDispatch } from 'typings/dynamic';
import getSectionState from 'Utilities/State/getSectionState';
import { set } from '../baseActions';

function createSetServerSideCollectionSortHandler(
  section: string,
  fetchHandler: SectionThunkAction
) {
  return function (
    getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    const sectionState = getSectionState(getState(), section, true);
    const sortKey = payload.sortKey || sectionState.sortKey;
    let sortDirection = payload.sortDirection;

    if (!sortDirection) {
      if (payload.sortKey === sectionState.sortKey) {
        sortDirection =
          sectionState.sortDirection === sortDirections.ASCENDING
            ? sortDirections.DESCENDING
            : sortDirections.ASCENDING;
      } else {
        sortDirection = sectionState.sortDirection;
      }
    }

    dispatch(set({ section, sortKey, sortDirection }));
    dispatch(fetchHandler());
  };
}

export default createSetServerSideCollectionSortHandler;
