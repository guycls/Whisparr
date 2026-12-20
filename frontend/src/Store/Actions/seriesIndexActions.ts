import { createAction } from 'redux-actions';
import {
  cardSizeFromPosterSize,
  clampSitesCardSize,
  posterSizeFromCardSize,
} from 'Series/Index/cardSize';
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

export const section = 'seriesIndex';

//
// State

export const defaultState = {
  ...createSeriesIndexDefaultState(),
  cardSize: null,
};

export const persistState = [
  ...createSeriesIndexPersistState(section),
  'seriesIndex.cardSize',
];

//
// Actions Types

export const SET_SERIES_SORT = 'seriesIndex/setSeriesSort';
export const SET_SERIES_FILTER = 'seriesIndex/setSeriesFilter';
export const SET_SERIES_VIEW = 'seriesIndex/setSeriesView';
export const SET_SERIES_TABLE_OPTION = 'seriesIndex/setSeriesTableOption';
export const SET_SERIES_POSTER_OPTION = 'seriesIndex/setSeriesPosterOption';
export const SET_SERIES_OVERVIEW_OPTION = 'seriesIndex/setSeriesOverviewOption';
export const SET_SERIES_CARD_SIZE = 'seriesIndex/setSeriesCardSize';

//
// Action Creators

export const setSeriesSort = createAction(SET_SERIES_SORT);
export const setSeriesFilter = createAction(SET_SERIES_FILTER);
export const setSeriesView = createAction(SET_SERIES_VIEW);
export const setSeriesTableOption = createAction(SET_SERIES_TABLE_OPTION);
export const setSeriesPosterOption = createAction(SET_SERIES_POSTER_OPTION);
export const setSeriesOverviewOption = createAction(SET_SERIES_OVERVIEW_OPTION);
export const setSeriesCardSize = createAction(SET_SERIES_CARD_SIZE);

//
// Reducers

export const reducers = createHandleActions(
  {
    [SET_SERIES_SORT]: createSetClientSideCollectionSortReducer(section),
    [SET_SERIES_FILTER]: createSetClientSideCollectionFilterReducer(section),

    [SET_SERIES_VIEW]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, { view: payload.view });
    },

    [SET_SERIES_TABLE_OPTION]: createSetTableOptionReducer(section),

    [SET_SERIES_POSTER_OPTION]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      const posterOptions = state.posterOptions;
      const nextState: AnyObject = {
        ...state,
        posterOptions: {
          ...posterOptions,
          ...payload,
        },
      };

      if (payload.size) {
        const cardSize = cardSizeFromPosterSize(payload.size);

        nextState.cardSize = cardSize;
        nextState.overviewOptions = {
          ...state.overviewOptions,
          size: posterSizeFromCardSize(cardSize),
        };
      }

      return nextState;
    },

    [SET_SERIES_OVERVIEW_OPTION]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      const overviewOptions = state.overviewOptions;
      const nextState: AnyObject = {
        ...state,
        overviewOptions: {
          ...overviewOptions,
          ...payload,
        },
      };

      if (payload.size) {
        const cardSize = cardSizeFromPosterSize(payload.size);

        nextState.cardSize = cardSize;
        nextState.posterOptions = {
          ...state.posterOptions,
          size: posterSizeFromCardSize(cardSize),
        };
      }

      return nextState;
    },

    [SET_SERIES_CARD_SIZE]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      const cardSize = clampSitesCardSize(payload.cardSize);
      const size = posterSizeFromCardSize(cardSize);

      return {
        ...state,
        cardSize,
        posterOptions: {
          ...state.posterOptions,
          size,
        },
        overviewOptions: {
          ...state.overviewOptions,
          size,
        },
      };
    },
  },
  defaultState,
  section
);
