import { createAction } from 'redux-actions';
import AppState from 'App/State/AppState';
import { sortDirections } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import {
  pruneUnifiedGridWindowPages,
  UNIFIED_GRID_WINDOW_PAGE_SIZE,
} from 'Series/Details/unifiedGridLayout';
import { createThunk, handleThunks } from 'Store/thunks';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import {
  getResolvedRuntimeMaxMinutes,
  isFullRuntimeRange,
  resolveRuntimeFilter,
} from 'Utilities/Number/runtimeFilterUtils';
import { QUALITY_FILTER_MAX_INDEX } from 'Utilities/Quality/qualityFilterTiers';
import { set } from './baseActions';
import createHandleActions from './Creators/createHandleActions';
import createClearReducer from './Creators/Reducers/createClearReducer';

//
// Variables

export const section = 'seriesDetails';

//
// State

export const defaultState = {
  view: 'unifiedGrid',
  monitorStatusFilter: 'all',
  qualityFilter: {
    minIndex: 0,
    maxIndex: 6,
  },
  runtimeFilter: {
    minMinutes: 0,
    maxMinutes: null,
  },
  maxEpisodeRuntime: 0,
  activeSeriesId: 0,
  cardSize: 200,
  sceneModalPanePercent: 50,
  isFilterBoundsFetching: false,
  isFilterBoundsPopulated: false,
  filterBoundsError: null,
  unifiedGrid: {
    sortKey: 'episodes.releaseDate',
    sortDirection: sortDirections.DESCENDING,
    windowPageSize: UNIFIED_GRID_WINDOW_PAGE_SIZE,
    windowPages: {},
    windowFetchingPages: [],
    sceneOrder: [],
    isSceneOrderFetching: false,
    isSceneOrderPopulated: false,
    sceneOrderError: null,
  },
  sceneBookmarks: {
    seriesId: 0,
    isFetching: false,
    isPopulated: false,
    error: null,
    releaseDateAscending: [],
    releaseDateDescending: [],
    titleAscending: [],
    titleDescending: [],
  },
};

export const defaultRuntimeFilter = defaultState.runtimeFilter;

export const SERIES_DETAILS_CARD_SIZE_MIN = 140;
export const SERIES_DETAILS_CARD_SIZE_MAX = 360;
export const SERIES_DETAILS_CARD_SIZE_STEP = 10;

export const persistState = [
  'seriesDetails.view',
  'seriesDetails.monitorStatusFilter',
  'seriesDetails.qualityFilter',
  'seriesDetails.runtimeFilter',
  'seriesDetails.cardSize',
  'seriesDetails.sceneModalPanePercent',
];

//
// Actions Types

export const SET_SERIES_DETAILS_VIEW = 'seriesDetails/setSeriesDetailsView';
export const SET_SERIES_DETAILS_MONITOR_STATUS_FILTER =
  'seriesDetails/setSeriesDetailsMonitorStatusFilter';
export const SET_SERIES_DETAILS_QUALITY_FILTER =
  'seriesDetails/setSeriesDetailsQualityFilter';
export const SET_SERIES_DETAILS_RUNTIME_FILTER =
  'seriesDetails/setSeriesDetailsRuntimeFilter';
export const SET_SERIES_DETAILS_CARD_SIZE =
  'seriesDetails/setSeriesDetailsCardSize';
export const SET_SERIES_DETAILS_ACTIVE_SERIES =
  'seriesDetails/setSeriesDetailsActiveSeries';
export const FETCH_SERIES_DETAILS_FILTER_BOUNDS =
  'seriesDetails/fetchSeriesDetailsFilterBounds';
export const FETCH_SERIES_DETAILS_EPISODE_ORDER =
  'seriesDetails/fetchSeriesDetailsEpisodeOrder';
export const FETCH_SERIES_DETAILS_UNIFIED_GRID_WINDOW =
  'seriesDetails/fetchSeriesDetailsUnifiedGridWindow';
export const CLEAR_SERIES_DETAILS_UNIFIED_GRID =
  'seriesDetails/clearSeriesDetailsUnifiedGrid';
export const SET_SERIES_DETAILS_SORT = 'seriesDetails/setSeriesDetailsSort';
export const SYNC_SERIES_DETAILS_UNIFIED_GRID_SORT =
  'seriesDetails/syncSeriesDetailsUnifiedGridSort';
export const FETCH_SERIES_SCENE_BOOKMARKS =
  'seriesDetails/fetchSeriesSceneBookmarks';
export const TOGGLE_SERIES_SCENE_BOOKMARK =
  'seriesDetails/toggleSeriesSceneBookmark';

//
// Action Creators

export const setSeriesDetailsView = createAction(SET_SERIES_DETAILS_VIEW);
export const setSeriesDetailsMonitorStatusFilter = createAction(
  SET_SERIES_DETAILS_MONITOR_STATUS_FILTER
);
export const setSeriesDetailsQualityFilter = createAction(
  SET_SERIES_DETAILS_QUALITY_FILTER
);
export const setSeriesDetailsRuntimeFilter = createAction(
  SET_SERIES_DETAILS_RUNTIME_FILTER
);
export const setSeriesDetailsCardSize = createAction(
  SET_SERIES_DETAILS_CARD_SIZE
);
export const setSeriesDetailsActiveSeries = createAction(
  SET_SERIES_DETAILS_ACTIVE_SERIES
);
export const fetchSeriesDetailsFilterBounds = createThunk(
  FETCH_SERIES_DETAILS_FILTER_BOUNDS
);
export const fetchSeriesDetailsEpisodeOrder = createThunk(
  FETCH_SERIES_DETAILS_EPISODE_ORDER
);
export const fetchSeriesDetailsUnifiedGridWindow = createThunk(
  FETCH_SERIES_DETAILS_UNIFIED_GRID_WINDOW
);
export const clearSeriesDetailsUnifiedGrid = createAction(
  CLEAR_SERIES_DETAILS_UNIFIED_GRID
);
export const setSeriesDetailsSort = createThunk(SET_SERIES_DETAILS_SORT);
export const syncSeriesDetailsUnifiedGridSort = createThunk(
  SYNC_SERIES_DETAILS_UNIFIED_GRID_SORT
);
export const fetchSeriesSceneBookmarks = createThunk(
  FETCH_SERIES_SCENE_BOOKMARKS
);
export const toggleSeriesSceneBookmark = createThunk(
  TOGGLE_SERIES_SCENE_BOOKMARK
);

function emptySceneBookmarks(seriesId = 0) {
  return {
    seriesId,
    isFetching: false,
    isPopulated: false,
    error: null,
    releaseDateAscending: [],
    releaseDateDescending: [],
    titleAscending: [],
    titleDescending: [],
  };
}

function normalizeSceneBookmarks(seriesId: number, data: AnyObject) {
  return {
    seriesId,
    isFetching: false,
    isPopulated: true,
    error: null,
    releaseDateAscending: data.releaseDateAscending || [],
    releaseDateDescending: data.releaseDateDescending || [],
    titleAscending: data.titleAscending || [],
    titleDescending: data.titleDescending || [],
  };
}

let sceneBookmarkFetchId = 0;
let sceneBookmarkRevision = 0;

export function toSeriesDetailsSortKey(sortKey: string) {
  if (sortKey === 'title' || sortKey === 'episodes.title') {
    return 'title';
  }

  if (
    sortKey === 'releaseDate' ||
    sortKey === 'episodes.releaseDate' ||
    sortKey === 'episodes.airDateUtc'
  ) {
    return 'releaseDate';
  }

  return sortKey;
}

export function getSceneBookmarkListKey(
  sortKey: string,
  sortDirection: SortDirection
) {
  const normalized = toSeriesDetailsSortKey(sortKey);
  const field = normalized === 'title' ? 'title' : 'releaseDate';
  const direction =
    sortDirection === sortDirections.ASCENDING ? 'Ascending' : 'Descending';

  return `${field}${direction}`;
}

function toUnifiedGridSortKey(sortKey: string) {
  return sortKey === 'title' ? 'episodes.title' : 'episodes.releaseDate';
}

function applyEpisodeSortToUnifiedGrid(
  getState: () => AppState,
  dispatch: ThunkDispatch
) {
  const { sortKey, sortDirection } = getState().episodes;
  const usesEpisodeSort = sortKey === 'title' || sortKey === 'releaseDate';

  dispatch(
    set({
      section: 'seriesDetails.unifiedGrid',
      sortKey: toUnifiedGridSortKey(usesEpisodeSort ? sortKey : 'releaseDate'),
      sortDirection: usesEpisodeSort
        ? sortDirection
        : sortDirections.DESCENDING,
    })
  );
}

function unifiedGridFetchDataAugmenter(
  getState: () => AppState,
  payload: AnyObject,
  data: AnyObject
) {
  const {
    monitorStatusFilter,
    qualityFilter,
    runtimeFilter,
    maxEpisodeRuntime,
    activeSeriesId,
  } = getState().seriesDetails;

  const seriesId = payload.seriesId || activeSeriesId;

  const resolvedQualityFilter = qualityFilter ?? {
    minIndex: 0,
    maxIndex: QUALITY_FILTER_MAX_INDEX,
  };

  const resolvedRuntimeFilter = resolveRuntimeFilter(
    runtimeFilter ?? {
      minMinutes: 0,
      maxMinutes: null,
    },
    maxEpisodeRuntime
  );

  data.seriesId = seriesId;
  data.includeImages = true;
  data.monitorStatus = monitorStatusFilter ?? 'all';
  data.qualityMinIndex = resolvedQualityFilter.minIndex;
  data.qualityMaxIndex = resolvedQualityFilter.maxIndex;

  if (
    maxEpisodeRuntime > 0 &&
    !isFullRuntimeRange(
      resolvedRuntimeFilter.minMinutes,
      resolvedRuntimeFilter.maxMinutes,
      maxEpisodeRuntime
    )
  ) {
    data.runtimeMinMinutes = resolvedRuntimeFilter.minMinutes;
    data.runtimeMaxMinutes =
      getResolvedRuntimeMaxMinutes(
        resolvedRuntimeFilter.maxMinutes,
        maxEpisodeRuntime
      ) ?? maxEpisodeRuntime;
  }
}

let sceneOrderGeneration = 0;
let sceneOrderRequestKey: string | null = null;
let windowRange = {
  generation: 0,
  startPage: 1,
  endPage: 1,
};
const windowRequestAborts = new Map<number, () => void>();

function isUnifiedGridWindowPageNear(
  page: number,
  startPage: number,
  endPage: number
) {
  return page >= startPage - 1 && page <= endPage + 1;
}

function abortAllUnifiedGridWindowRequests() {
  windowRequestAborts.forEach((abortRequest) => {
    abortRequest();
  });
  windowRequestAborts.clear();
}

function abortUnifiedGridWindowRequestsOutside(
  startPage: number,
  endPage: number,
  getState: () => AppState,
  dispatch: ThunkDispatch
) {
  const abortedPages: number[] = [];

  Array.from(windowRequestAborts.entries()).forEach(([page, abortRequest]) => {
    if (isUnifiedGridWindowPageNear(page, startPage, endPage)) {
      return;
    }

    abortRequest();
    windowRequestAborts.delete(page);
    abortedPages.push(page);
  });

  if (!abortedPages.length) {
    return;
  }

  const current = getState().seriesDetails.unifiedGrid;

  dispatch(
    set({
      section: 'seriesDetails.unifiedGrid',
      windowFetchingPages: (current.windowFetchingPages || []).filter(
        (item) => !abortedPages.includes(item)
      ),
    })
  );
}

function emptyUnifiedGridWindow() {
  return {
    windowPages: {},
    windowFetchingPages: [],
    sceneOrder: [],
    isSceneOrderFetching: false,
    isSceneOrderPopulated: false,
    sceneOrderError: null,
  };
}

//
// Action Handlers

export const actionHandlers = handleThunks({
  [FETCH_SERIES_DETAILS_FILTER_BOUNDS]: function (
    _getState,
    payload,
    dispatch
  ) {
    dispatch(
      set({
        section,
        isFilterBoundsFetching: true,
      })
    );

    const promise = createAjaxRequest({
      url: '/episode/filterBounds',
      data: {
        seriesId: payload.seriesId,
      },
    }).request;

    promise.done((response) => {
      dispatch(
        set({
          section,
          maxEpisodeRuntime: response.maxEpisodeRuntime,
          isFilterBoundsFetching: false,
          isFilterBoundsPopulated: true,
          filterBoundsError: null,
        })
      );
    });

    promise.fail((xhr) => {
      dispatch(
        set({
          section,
          isFilterBoundsFetching: false,
          isFilterBoundsPopulated: false,
          filterBoundsError: xhr,
        })
      );
    });
  },

  [SET_SERIES_DETAILS_SORT]: function (getState, payload, dispatch) {
    const { sortKey: currentSortKey, sortDirection: currentSortDirection } =
      getState().episodes;

    const sortKey = payload.sortKey;
    let sortDirection = payload.sortDirection;

    if (!sortDirection) {
      if (sortKey === currentSortKey) {
        sortDirection =
          currentSortDirection === sortDirections.ASCENDING
            ? sortDirections.DESCENDING
            : sortDirections.ASCENDING;
      } else {
        sortDirection = currentSortDirection;
      }
    }

    dispatch({
      type: 'episodes/setEpisodesSort',
      payload: {
        sortKey,
        sortDirection,
      },
    });

    applyEpisodeSortToUnifiedGrid(getState, dispatch);
  },

  [SYNC_SERIES_DETAILS_UNIFIED_GRID_SORT]: function (
    getState,
    _payload,
    dispatch
  ) {
    applyEpisodeSortToUnifiedGrid(getState, dispatch);
  },

  [FETCH_SERIES_DETAILS_EPISODE_ORDER]: function (getState, payload, dispatch) {
    const seriesId =
      payload.seriesId || getState().seriesDetails.activeSeriesId;
    const unifiedGrid = getState().seriesDetails.unifiedGrid;
    const data: AnyObject = {};

    unifiedGridFetchDataAugmenter(getState, { seriesId }, data);
    data.sortKey = unifiedGrid.sortKey;
    data.sortDirection = unifiedGrid.sortDirection;
    delete data.includeImages;

    const requestKey = JSON.stringify(data);

    // The saved sort and the runtime filter reset reach the grid just after it
    // mounts, so it asks again for the order that is already on its way.
    if (
      payload.reusePending &&
      unifiedGrid.isSceneOrderFetching &&
      requestKey === sceneOrderRequestKey
    ) {
      return;
    }

    sceneOrderRequestKey = requestKey;
    sceneOrderGeneration += 1;
    const generation = sceneOrderGeneration;
    abortAllUnifiedGridWindowRequests();

    dispatch(
      set({
        section: 'seriesDetails.unifiedGrid',
        ...emptyUnifiedGridWindow(),
        isSceneOrderFetching: true,
      })
    );

    if (!seriesId) {
      dispatch(
        set({
          section: 'seriesDetails.unifiedGrid',
          isSceneOrderFetching: false,
          isSceneOrderPopulated: true,
          sceneOrder: [],
        })
      );

      return;
    }

    const promise = createAjaxRequest({
      url: '/episode/order',
      data,
    }).request;

    promise.done((response) => {
      if (generation !== sceneOrderGeneration) {
        return;
      }

      dispatch(
        set({
          section: 'seriesDetails.unifiedGrid',
          sceneOrder: response || [],
          isSceneOrderFetching: false,
          isSceneOrderPopulated: true,
          sceneOrderError: null,
        })
      );
    });

    promise.fail((xhr) => {
      if (generation !== sceneOrderGeneration) {
        return;
      }

      dispatch(
        set({
          section: 'seriesDetails.unifiedGrid',
          isSceneOrderFetching: false,
          isSceneOrderPopulated: false,
          sceneOrderError: xhr,
        })
      );
    });
  },

  [FETCH_SERIES_DETAILS_UNIFIED_GRID_WINDOW]: function (
    getState,
    payload,
    dispatch
  ) {
    const generation = sceneOrderGeneration;
    const page = payload.page;
    const startPage = payload.startPage || page;
    const endPage = payload.endPage || page;
    const seriesId =
      payload.seriesId || getState().seriesDetails.activeSeriesId;

    windowRange = {
      generation,
      startPage,
      endPage,
    };
    abortUnifiedGridWindowRequestsOutside(
      startPage,
      endPage,
      getState,
      dispatch
    );

    if (!seriesId || !page) {
      return;
    }

    const unifiedGrid = getState().seriesDetails.unifiedGrid;
    const pageSize =
      unifiedGrid.windowPageSize || UNIFIED_GRID_WINDOW_PAGE_SIZE;
    const windowPages = unifiedGrid.windowPages || {};
    const windowFetchingPages = unifiedGrid.windowFetchingPages || [];

    if (windowPages[page] || windowFetchingPages.includes(page)) {
      dispatch(
        set({
          section: 'seriesDetails.unifiedGrid',
          windowPages: pruneUnifiedGridWindowPages(
            windowPages,
            startPage,
            endPage
          ),
        })
      );

      return;
    }

    dispatch(
      set({
        section: 'seriesDetails.unifiedGrid',
        windowFetchingPages: windowFetchingPages.concat(page),
        windowPages: pruneUnifiedGridWindowPages(
          windowPages,
          startPage,
          endPage
        ),
      })
    );

    const data: AnyObject = {
      page,
      pageSize,
    };
    unifiedGridFetchDataAugmenter(getState, { seriesId }, data);
    data.sortKey = getState().seriesDetails.unifiedGrid.sortKey;
    data.sortDirection = getState().seriesDetails.unifiedGrid.sortDirection;

    const { request, abortRequest } = createAjaxRequest({
      url: '/episode/paged',
      data,
    });

    windowRequestAborts.set(page, abortRequest);

    const releaseWindowRequest = () => {
      if (windowRequestAborts.get(page) === abortRequest) {
        windowRequestAborts.delete(page);
      }
    };

    request.done((response) => {
      releaseWindowRequest();

      if (
        generation !== sceneOrderGeneration ||
        generation !== windowRange.generation
      ) {
        return;
      }

      if (
        !isUnifiedGridWindowPageNear(
          page,
          windowRange.startPage,
          windowRange.endPage
        )
      ) {
        const current = getState().seriesDetails.unifiedGrid;
        dispatch(
          set({
            section: 'seriesDetails.unifiedGrid',
            windowFetchingPages: (current.windowFetchingPages || []).filter(
              (item) => item !== page
            ),
          })
        );

        return;
      }

      const current = getState().seriesDetails.unifiedGrid;
      const nextPages = {
        ...(current.windowPages || {}),
        [page]: response.records || [],
      };

      dispatch(
        set({
          section: 'seriesDetails.unifiedGrid',
          windowPages: pruneUnifiedGridWindowPages(
            nextPages,
            windowRange.startPage,
            windowRange.endPage
          ),
          windowFetchingPages: (current.windowFetchingPages || []).filter(
            (item) => item !== page
          ),
        })
      );
    });

    request.fail((xhr) => {
      releaseWindowRequest();

      if (xhr && xhr.aborted) {
        return;
      }

      if (generation !== sceneOrderGeneration) {
        return;
      }

      const current = getState().seriesDetails.unifiedGrid;

      dispatch(
        set({
          section: 'seriesDetails.unifiedGrid',
          windowFetchingPages: (current.windowFetchingPages || []).filter(
            (item) => item !== page
          ),
        })
      );
    });
  },

  [FETCH_SERIES_SCENE_BOOKMARKS]: function (getState, payload, dispatch) {
    const seriesId = payload.seriesId;
    sceneBookmarkFetchId += 1;
    const fetchId = sceneBookmarkFetchId;
    const revision = sceneBookmarkRevision;

    if (!seriesId) {
      dispatch(
        set({
          section,
          sceneBookmarks: emptySceneBookmarks(),
        })
      );

      return;
    }

    const current =
      getState().seriesDetails.sceneBookmarks || emptySceneBookmarks();

    dispatch(
      set({
        section,
        sceneBookmarks: {
          ...(current.seriesId === seriesId
            ? current
            : emptySceneBookmarks(seriesId)),
          seriesId,
          isFetching: true,
          error: null,
        },
      })
    );

    const promise = createAjaxRequest({
      url: `/series/${seriesId}/scenebookmark`,
    }).request;

    promise.done((data) => {
      if (
        fetchId !== sceneBookmarkFetchId ||
        revision !== sceneBookmarkRevision
      ) {
        return;
      }

      dispatch(
        set({
          section,
          sceneBookmarks: normalizeSceneBookmarks(seriesId, data || {}),
        })
      );
    });

    promise.fail((xhr) => {
      if (
        fetchId !== sceneBookmarkFetchId ||
        revision !== sceneBookmarkRevision
      ) {
        return;
      }

      const latest =
        getState().seriesDetails.sceneBookmarks ||
        emptySceneBookmarks(seriesId);

      dispatch(
        set({
          section,
          sceneBookmarks: {
            ...(latest.seriesId === seriesId
              ? latest
              : emptySceneBookmarks(seriesId)),
            seriesId,
            isFetching: false,
            error: xhr,
          },
        })
      );
    });
  },

  [TOGGLE_SERIES_SCENE_BOOKMARK]: function (getState, payload, dispatch) {
    const { seriesId, episodeId, sortKey, sortDirection } = payload;
    const listKey = getSceneBookmarkListKey(sortKey, sortDirection);
    const previous: AnyObject =
      getState().seriesDetails.sceneBookmarks || emptySceneBookmarks(seriesId);
    const current = previous[listKey] || [];
    const next = current.includes(episodeId)
      ? current.filter((id: number) => id !== episodeId)
      : current.concat(episodeId);

    sceneBookmarkRevision += 1;
    const revision = sceneBookmarkRevision;

    dispatch(
      set({
        section,
        sceneBookmarks: {
          ...previous,
          seriesId,
          isPopulated: true,
          error: null,
          [listKey]: next,
        },
      })
    );

    const promise = createAjaxRequest({
      url: `/series/${seriesId}/scenebookmark`,
      method: 'POST',
      data: JSON.stringify({
        sortKey: toSeriesDetailsSortKey(sortKey),
        sortDirection,
        episodeId,
      }),
      dataType: 'json',
    }).request;

    promise.done((data) => {
      if (revision !== sceneBookmarkRevision) {
        return;
      }

      if (
        (getState().seriesDetails.sceneBookmarks || {}).seriesId !== seriesId
      ) {
        return;
      }

      dispatch(
        set({
          section,
          sceneBookmarks: normalizeSceneBookmarks(seriesId, data || {}),
        })
      );
    });

    promise.fail(() => {
      if (revision !== sceneBookmarkRevision) {
        return;
      }

      if (
        (getState().seriesDetails.sceneBookmarks || {}).seriesId !== seriesId
      ) {
        return;
      }

      dispatch(fetchSeriesSceneBookmarks({ seriesId }));
    });
  },
});

//
// Reducers

export const reducers = createHandleActions(
  {
    [SET_SERIES_DETAILS_VIEW]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, { view: payload.view });
    },

    [SET_SERIES_DETAILS_MONITOR_STATUS_FILTER]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, {
        monitorStatusFilter: payload.monitorStatusFilter,
      });
    },

    [SET_SERIES_DETAILS_QUALITY_FILTER]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, { qualityFilter: payload.qualityFilter });
    },

    [SET_SERIES_DETAILS_RUNTIME_FILTER]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, { runtimeFilter: payload.runtimeFilter });
    },

    [SET_SERIES_DETAILS_CARD_SIZE]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      const cardSize = Math.min(
        SERIES_DETAILS_CARD_SIZE_MAX,
        Math.max(SERIES_DETAILS_CARD_SIZE_MIN, Math.round(payload.cardSize))
      );

      return Object.assign({}, state, { cardSize });
    },

    [SET_SERIES_DETAILS_ACTIVE_SERIES]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, { activeSeriesId: payload.seriesId });
    },

    [CLEAR_SERIES_DETAILS_UNIFIED_GRID]: createClearReducer(
      'seriesDetails.unifiedGrid',
      emptyUnifiedGridWindow()
    ),
  },
  defaultState,
  section
);
