import { createAction } from 'redux-actions';
import { AnyObject } from 'typings/dynamic';
import createHandleActions from './Creators/createHandleActions';
import {
  createSeriesIndexDefaultState,
  createSeriesIndexPersistState,
} from './Creators/createSeriesIndexState';
import createSetClientSideCollectionFilterReducer from './Creators/Reducers/createSetClientSideCollectionFilterReducer';
import createSetClientSideCollectionSortReducer from './Creators/Reducers/createSetClientSideCollectionSortReducer';
import createSetTableOptionReducer from './Creators/Reducers/createSetTableOptionReducer';

//
// Variables

export const section = 'javSeriesIndex';

//
// State

export const defaultState = createSeriesIndexDefaultState();

export const persistState = createSeriesIndexPersistState(section);

//
// Actions Types

export const SET_JAV_SERIES_SORT = 'javSeriesIndex/setJavSeriesSort';
export const SET_JAV_SERIES_FILTER = 'javSeriesIndex/setJavSeriesFilter';
export const SET_JAV_SERIES_VIEW = 'javSeriesIndex/setJavSeriesView';
export const SET_JAV_SERIES_TABLE_OPTION =
  'javSeriesIndex/setJavSeriesTableOption';

//
// Action Creators

export const setJavSeriesSort = createAction(SET_JAV_SERIES_SORT);
export const setJavSeriesFilter = createAction(SET_JAV_SERIES_FILTER);
export const setJavSeriesView = createAction(SET_JAV_SERIES_VIEW);
export const setJavSeriesTableOption = createAction(
  SET_JAV_SERIES_TABLE_OPTION
);

//
// Reducers

export const reducers = createHandleActions(
  {
    [SET_JAV_SERIES_SORT]: createSetClientSideCollectionSortReducer(section),
    [SET_JAV_SERIES_FILTER]:
      createSetClientSideCollectionFilterReducer(section),

    [SET_JAV_SERIES_VIEW]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, { view: payload.view });
    },

    [SET_JAV_SERIES_TABLE_OPTION]: createSetTableOptionReducer(section),
  },
  defaultState,
  section
);
