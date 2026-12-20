import _ from 'lodash';
import { batchActions } from 'redux-batched-actions';
import AppState from 'App/State/AppState';
import { AnyObject, FetchDataAugmenter, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import findSelectedFilters from 'Utilities/Filter/findSelectedFilters';
import getSectionState from 'Utilities/State/getSectionState';
import { set, updateServerSideCollection } from '../baseActions';

function createFetchServerSideCollectionHandler(
  section: string,
  url: string,
  fetchDataAugmenter?: FetchDataAugmenter
) {
  const [baseSection] = section.split('.');

  return function (
    getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    const sectionState = getSectionState(getState(), section, true);
    const page = payload.page || sectionState.page || 1;

    dispatch(set({ section, isFetching: true }));

    const data: AnyObject = Object.assign(
      { page },
      _.pick(sectionState, ['pageSize', 'sortDirection', 'sortKey'])
    );

    if (payload.pageSize) {
      data.pageSize = payload.pageSize;
    }

    if (fetchDataAugmenter) {
      fetchDataAugmenter(getState, payload, data);
    }

    const { selectedFilterKey, filters } = sectionState;

    const customFilters = getState().customFilters.items.filter(
      (customFilter) => {
        return (
          customFilter.type === section || customFilter.type === baseSection
        );
      }
    );

    const selectedFilters = findSelectedFilters(
      selectedFilterKey,
      filters,
      customFilters
    );

    selectedFilters.forEach((filter) => {
      data[filter.key] = filter.value;
    });

    const promise = createAjaxRequest({
      url,
      data,
      traditional: true,
    }).request;

    promise.done((response) => {
      dispatch(
        batchActions([
          updateServerSideCollection({ section, data: response }),

          set({
            section,
            isFetching: false,
            isPopulated: true,
            error: null,
          }),
        ])
      );
    });

    promise.fail((xhr) => {
      dispatch(
        set({
          section,
          isFetching: false,
          isPopulated: false,
          error: xhr,
        })
      );
    });
  };
}

export default createFetchServerSideCollectionHandler;
