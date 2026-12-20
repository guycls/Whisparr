import _ from 'lodash';
import { createAction } from 'redux-actions';
import { batchActions } from 'redux-batched-actions';
import { sortDirections } from 'Helpers/Props';
import { createThunk, handleThunks } from 'Store/thunks';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import createProgressId from 'Utilities/createProgressId';
import { set, update } from './baseActions';
import createHandleActions from './Creators/createHandleActions';
import createSearchProgressPoller from './Creators/createSearchProgressPoller';
import createSetClientSideCollectionSortReducer from './Creators/Reducers/createSetClientSideCollectionSortReducer';

//
// Variables

export const section = 'siteRip';

const SCENES_PAGE_SIZE = 5000;

let abortCurrentRequest: (() => void) | null = null;
let matchProgressPollTimeout: ReturnType<typeof setTimeout> | null = null;
let matchProgressPollCancelled = false;
let scenesRequestId = 0;

const searchProgress = createSearchProgressPoller({
  section,
  url: '/siterip/search/progress',
});

function cancelMatchProgressPolling() {
  matchProgressPollCancelled = true;

  if (matchProgressPollTimeout) {
    clearTimeout(matchProgressPollTimeout);
    matchProgressPollTimeout = null;
  }
}

function stopMatchProgressPolling(dispatch: ThunkDispatch, clearState = true) {
  cancelMatchProgressPolling();

  if (!clearState) {
    return;
  }

  dispatch(
    set({
      section,
      matchStatusMessage: null,
      matchPhase: null,
      matchCompletedFiles: 0,
      matchTotalFiles: 0,
      matchId: null,
    })
  );
}

function startMatchProgressPolling(matchId: string, dispatch: ThunkDispatch) {
  cancelMatchProgressPolling();
  matchProgressPollCancelled = false;

  const schedulePoll = () => {
    if (matchProgressPollCancelled) {
      return;
    }

    matchProgressPollTimeout = setTimeout(poll, 500);
  };

  const poll = () => {
    if (matchProgressPollCancelled) {
      return;
    }

    createAjaxRequest({
      url: `/siterip/match/progress/${matchId}`,
    })
      .request.done((data) => {
        if (matchProgressPollCancelled) {
          return;
        }

        if (data.error) {
          stopMatchProgressPolling(dispatch);

          dispatch(
            set({
              section,
              isMatching: false,
              isFilesFetching: false,
              matchError: data.error,
            })
          );

          return;
        }

        dispatch(
          set({
            section,
            matchStatusMessage: data.message,
            matchPhase: data.phase,
            matchCompletedFiles: data.completedFiles || 0,
            matchTotalFiles: data.totalFiles || 0,
            matchId,
          })
        );

        if (data.isComplete) {
          stopMatchProgressPolling(dispatch);

          const matches = data.matches || [];
          const selections: AnyObject = {};

          matches.forEach((match: AnyObject, index: number) => {
            selections[index] = {
              selected: match.selectedByDefault,
              episodeId: match.matchedEpisodeId,
            };
          });

          dispatch(
            set({
              section,
              isMatching: false,
              isFilesFetching: false,
              matches,
              torrentFiles: data.torrentFiles || [],
              selections,
              matchError: null,
            })
          );

          return;
        }

        schedulePoll();
      })
      .fail((xhr) => {
        if (matchProgressPollCancelled) {
          return;
        }

        if (xhr.status === 404 || xhr.status === 0) {
          schedulePoll();
          return;
        }

        stopMatchProgressPolling(dispatch);

        dispatch(
          set({
            section,
            isMatching: false,
            isFilesFetching: false,
            matchError: (xhr.responseJSON && xhr.responseJSON.message) || xhr,
          })
        );
      });
  };

  poll();
}

//
// State

export const defaultState = {
  isFetching: false,
  isPopulated: false,
  error: null,
  items: [],
  searchStatusMessage: null,
  searchId: null,
  sortKey: 'releaseWeight',
  sortDirection: sortDirections.ASCENDING,
  sortPredicates: {
    age: function (item: AnyObject) {
      return item.ageMinutes;
    },

    peers: function (item: AnyObject) {
      const seeders = item.seeders || 0;
      const leechers = item.leechers || 0;

      return seeders * 1000000 + leechers;
    },

    rejections: function (item: AnyObject) {
      const rejections = item.rejections;
      const releaseWeight = item.releaseWeight;

      if (rejections.length !== 0) {
        return releaseWeight + 1000000;
      }

      return releaseWeight;
    },

    releaseWeight: function (item: AnyObject) {
      const rejections = item.rejections;
      const releaseWeight = item.releaseWeight;

      if (rejections.length === 0) {
        return releaseWeight;
      }

      return releaseWeight + 1000000;
    },
  },
  view: 'search',
  selectedRelease: null,
  torrentFiles: [],
  isFilesFetching: false,
  filesError: null,
  matches: [],
  isMatching: false,
  matchError: null,
  matchId: null,
  matchStatusMessage: null,
  matchPhase: null,
  matchCompletedFiles: 0,
  matchTotalFiles: 0,
  selections: {},
  scenes: {
    seriesId: null,
    isPopulated: false,
    error: null,
    items: [],
    loadedCount: 0,
    totalCount: 0,
  },
  isGrabbing: false,
  isGrabbed: false,
  grabError: null,
};

//
// Actions Types

export const FETCH_SITE_RIP_RELEASES = 'siteRip/fetchSiteRipReleases';
export const CANCEL_FETCH_SITE_RIP_RELEASES =
  'siteRip/cancelFetchSiteRipReleases';
export const CLEAR_SITE_RIP = 'siteRip/clearSiteRip';
export const SET_SITE_RIP_VIEW = 'siteRip/setSiteRipView';
export const SET_SITE_RIP_RELEASE = 'siteRip/setSiteRipRelease';
export const FETCH_SITE_RIP_SCENES = 'siteRip/fetchSiteRipScenes';
export const START_SITE_RIP_MATCHING = 'siteRip/startSiteRipMatching';
export const SET_SITE_RIP_SELECTION = 'siteRip/setSiteRipSelection';
export const SET_SITE_RIP_EPISODE = 'siteRip/setSiteRipEpisode';
export const SET_SITE_RIP_SORT = 'siteRip/setSiteRipSort';
export const GRAB_SITE_RIP = 'siteRip/grabSiteRip';

//
// Action Creators

export const fetchSiteRipReleases = createThunk(FETCH_SITE_RIP_RELEASES);
export const cancelFetchSiteRipReleases = createThunk(
  CANCEL_FETCH_SITE_RIP_RELEASES
);
export const clearSiteRip = createThunk(CLEAR_SITE_RIP);
export const setSiteRipView = createAction(SET_SITE_RIP_VIEW);
export const setSiteRipRelease = createAction(SET_SITE_RIP_RELEASE);
export const fetchSiteRipScenes = createThunk(FETCH_SITE_RIP_SCENES);
export const startSiteRipMatching = createThunk(START_SITE_RIP_MATCHING);
export const setSiteRipSelection = createAction(SET_SITE_RIP_SELECTION);
export const setSiteRipEpisode = createAction(SET_SITE_RIP_EPISODE);
export const setSiteRipSort = createAction(SET_SITE_RIP_SORT);
export const grabSiteRip = createThunk(GRAB_SITE_RIP);

//
// Action Handlers

export const actionHandlers = handleThunks({
  [FETCH_SITE_RIP_RELEASES]: function (_getState, payload, dispatch) {
    const searchId = createProgressId();

    dispatch(
      set({
        section,
        isFetching: true,
        searchStatusMessage: null,
        searchId,
      })
    );

    searchProgress.start(searchId, dispatch);

    const { request, abortRequest } = createAjaxRequest({
      url: '/siterip/search',
      data: {
        ...payload,
        searchId,
      },
      traditional: true,
    });

    request.done((data) => {
      searchProgress.stop(dispatch);

      dispatch(
        batchActions([
          update({ section, data }),
          set({
            section,
            isFetching: false,
            isPopulated: true,
            error: null,
          }),
        ])
      );
    });

    request.fail((xhr) => {
      searchProgress.stop(dispatch);

      dispatch(
        set({
          section,
          isFetching: false,
          isPopulated: false,
          error: xhr.aborted ? null : xhr,
        })
      );
    });

    abortCurrentRequest = abortRequest;
  },

  [CANCEL_FETCH_SITE_RIP_RELEASES]: function (_getState, _payload, dispatch) {
    searchProgress.stop(dispatch);
    stopMatchProgressPolling(dispatch);

    if (abortCurrentRequest) {
      abortCurrentRequest();
    }
  },

  [CLEAR_SITE_RIP]: function (_getState, _payload, dispatch) {
    stopMatchProgressPolling(dispatch);

    // Ignore scenes that are still loading
    scenesRequestId += 1;

    dispatch(
      set({
        section,
        ...defaultState,
      })
    );
  },

  [FETCH_SITE_RIP_SCENES]: function (_getState, payload, dispatch) {
    const { seriesId } = payload;
    const scenesSection = 'siteRip.scenes';
    let items: AnyObject[] = [];

    scenesRequestId += 1;
    const requestId = scenesRequestId;

    dispatch(
      set({
        section: scenesSection,
        ...defaultState.scenes,
        seriesId,
      })
    );

    const fetchPage = (page: number) => {
      const { request } = createAjaxRequest({
        url: '/episode/paged',
        data: {
          seriesId,
          page,
          pageSize: SCENES_PAGE_SIZE,
          sortKey: 'episodes.releaseDate',
          sortDirection: sortDirections.DESCENDING,
        },
      });

      request.done(({ records, totalRecords }) => {
        if (requestId !== scenesRequestId) {
          return;
        }

        items = items.concat(records);

        if (records.length && page * SCENES_PAGE_SIZE < totalRecords) {
          dispatch(
            set({
              section: scenesSection,
              loadedCount: items.length,
              totalCount: totalRecords,
            })
          );

          fetchPage(page + 1);
          return;
        }

        // A scene added while loading moves others to the next page
        items = _.uniqBy(items, 'id');

        dispatch(
          set({
            section: scenesSection,
            isPopulated: true,
            items,
            loadedCount: items.length,
            totalCount: items.length,
          })
        );
      });

      request.fail((xhr) => {
        if (requestId !== scenesRequestId) {
          return;
        }

        dispatch(
          set({
            section: scenesSection,
            error: xhr,
          })
        );
      });
    };

    fetchPage(1);
  },

  [START_SITE_RIP_MATCHING]: function (_getState, payload, dispatch) {
    const matchId = createProgressId();

    cancelMatchProgressPolling();

    dispatch(
      set({
        section,
        isMatching: true,
        isFilesFetching: true,
        filesError: null,
        matchError: null,
        torrentFiles: [],
        matches: [],
        selections: {},
        matchStatusMessage: null,
        matchPhase: 'starting',
        matchCompletedFiles: 0,
        matchTotalFiles: 0,
        matchId,
      })
    );

    startMatchProgressPolling(matchId, dispatch);

    const promise = createAjaxRequest({
      url: '/siterip/match/start',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({
        matchId,
        seriesId: payload.seriesId,
        guid: payload.guid,
        indexerId: payload.indexerId,
      }),
    }).request;

    promise.fail((xhr) => {
      if (xhr.status >= 200 && xhr.status < 300) {
        return;
      }

      stopMatchProgressPolling(dispatch);

      dispatch(
        set({
          section,
          isMatching: false,
          isFilesFetching: false,
          matchError: (xhr.responseJSON && xhr.responseJSON.message) || xhr,
        })
      );
    });
  },

  [GRAB_SITE_RIP]: function (_getState, payload, dispatch) {
    dispatch(
      set({
        section,
        isGrabbing: true,
        grabError: null,
      })
    );

    const promise = createAjaxRequest({
      url: '/siterip/grab',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify(payload),
    }).request;

    promise.done(() => {
      dispatch(
        set({
          section,
          isGrabbing: false,
          isGrabbed: true,
          grabError: null,
        })
      );
    });

    promise.fail((xhr) => {
      dispatch(
        set({
          section,
          isGrabbing: false,
          isGrabbed: false,
          grabError:
            (xhr.responseJSON && xhr.responseJSON.message) ||
            'Failed to add to download queue',
        })
      );
    });
  },
});

//
// Reducers

export const reducers = createHandleActions(
  {
    [SET_SITE_RIP_VIEW]: (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) => {
      return Object.assign({}, state, {
        view: payload,
      });
    },

    [SET_SITE_RIP_RELEASE]: (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) => {
      return Object.assign({}, state, {
        selectedRelease: payload,
        view: 'matching',
      });
    },

    [SET_SITE_RIP_SELECTION]: (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) => {
      const { index, selected } = payload;
      const selections = { ...state.selections };

      selections[index] = {
        ...selections[index],
        selected,
      };

      return Object.assign({}, state, { selections });
    },

    [SET_SITE_RIP_EPISODE]: (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) => {
      const { index, episodeId } = payload;
      const selections = { ...state.selections };

      selections[index] = {
        ...selections[index],
        episodeId,
      };

      return Object.assign({}, state, { selections });
    },

    [SET_SITE_RIP_SORT]: createSetClientSideCollectionSortReducer(section),
  },
  defaultState,
  section
);
