import AppState from 'App/State/AppState';
import { AnyObject, SectionThunkAction, ThunkDispatch } from 'typings/dynamic';
import getSectionState from 'Utilities/State/getSectionState';
import pages from 'Utilities/State/pages';

function createSetServerSideCollectionPageHandler(
  section: string,
  page: string,
  fetchHandler: SectionThunkAction
) {
  return function (
    getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    const sectionState = getSectionState(getState(), section, true);
    const currentPage = sectionState.page || 1;
    let nextPage = 0;

    switch (page) {
      case pages.FIRST:
        nextPage = 1;
        break;
      case pages.PREVIOUS:
        nextPage = currentPage - 1;
        break;
      case pages.NEXT:
        nextPage = currentPage + 1;
        break;
      case pages.LAST:
        nextPage = sectionState.totalPages;
        break;
      default:
        nextPage = payload.page;
    }

    // If we prefer to update the page immediately we should
    // set the page and not pass a page to the fetch handler.

    // dispatch(set({ section, page: nextPage }));
    dispatch(fetchHandler({ page: nextPage }));
  };
}

export default createSetServerSideCollectionPageHandler;
