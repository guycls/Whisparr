import { createAction } from 'redux-actions';
import { batchActions } from 'redux-batched-actions';
import { FilterBuilderPropOption } from 'App/State/AppState';
import {
  filterBuilderTypes,
  filterBuilderValueTypes,
  filterTypePredicates,
  filterTypes,
  sortDirections,
} from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import Language from 'Language/Language';
import { createThunk, handleThunks } from 'Store/thunks';
import { AnyObject, AnyValue } from 'typings/dynamic';
import sortByProp from 'Utilities/Array/sortByProp';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import createProgressId from 'Utilities/createProgressId';
import translate from 'Utilities/String/translate';
import { set, update } from './baseActions';
import createHandleActions from './Creators/createHandleActions';
import createSearchProgressPoller from './Creators/createSearchProgressPoller';
import createSetClientSideCollectionFilterReducer from './Creators/Reducers/createSetClientSideCollectionFilterReducer';
import createSetClientSideCollectionSortReducer from './Creators/Reducers/createSetClientSideCollectionSortReducer';

//
// Variables

export const section = 'releases';
export const episodeSection = 'releases.episode';
export const seasonSection = 'releases.season';

let abortCurrentRequest: (() => void) | null = null;

const searchProgress = createSearchProgressPoller({
  section,
  url: '/release/search/progress',
});

//
// State

export const defaultState = {
  isFetching: false,
  isPopulated: false,
  error: null,
  items: [],
  searchStatusMessage: null,
  searchId: null,
  searchTerm: null,
  sortKey: 'releaseWeight',
  sortDirection: sortDirections.ASCENDING,
  sortPredicates: {
    age: function (item: AnyObject, _direction: SortDirection) {
      return item.ageMinutes;
    },

    peers: function (item: AnyObject, _direction: SortDirection) {
      const seeders = item.seeders || 0;
      const leechers = item.leechers || 0;

      return seeders * 1000000 + leechers;
    },

    languages: function (item: AnyObject, _direction: SortDirection) {
      if (item.languages.length > 1) {
        return 10000;
      }

      return item.languages[0]?.id ?? 0;
    },

    rejections: function (item: AnyObject, _direction: SortDirection) {
      const rejections = item.rejections;
      const releaseWeight = item.releaseWeight;

      if (rejections.length !== 0) {
        return releaseWeight + 1000000;
      }

      return releaseWeight;
    },

    releaseWeight: function (item: AnyObject, _direction: SortDirection) {
      const rejections = item.rejections;
      const releaseWeight = item.releaseWeight;

      // Prioritize approved releases (no rejections) at the top
      if (rejections.length === 0) {
        return releaseWeight;
      }

      // Push rejected releases to the bottom
      return releaseWeight + 1000000;
    },
  },

  filters: [
    {
      key: 'all',
      label: () => translate('All'),
      filters: [],
    },
    {
      key: 'season-pack',
      label: () => translate('SeasonPack'),
      filters: [
        {
          key: 'fullSeason',
          value: true,
          type: filterTypes.EQUAL,
        },
      ],
    },
    {
      key: 'not-season-pack',
      label: () => translate('NotSeasonPack'),
      filters: [
        {
          key: 'fullSeason',
          value: false,
          type: filterTypes.EQUAL,
        },
      ],
    },
  ],

  filterPredicates: {
    quality: function (item: AnyObject, value: AnyValue, type: string) {
      const qualityId = item.quality.quality.id;

      if (type === filterTypes.EQUAL) {
        return qualityId === value;
      }

      if (type === filterTypes.NOT_EQUAL) {
        return qualityId !== value;
      }

      // Default to false
      return false;
    },

    languages: function (item: AnyObject, filterValue: AnyValue, type: string) {
      const predicate = filterTypePredicates[type];

      const languages = item.languages.map(
        (language: Language) => language.name
      );

      return predicate(languages, filterValue);
    },

    rejectionCount: function (item: AnyObject, value: AnyValue, type: string) {
      const rejectionCount = item.rejections.length;

      switch (type) {
        case filterTypes.EQUAL:
          return rejectionCount === value;

        case filterTypes.GREATER_THAN:
          return rejectionCount > value;

        case filterTypes.GREATER_THAN_OR_EQUAL:
          return rejectionCount >= value;

        case filterTypes.LESS_THAN:
          return rejectionCount < value;

        case filterTypes.LESS_THAN_OR_EQUAL:
          return rejectionCount <= value;

        case filterTypes.NOT_EQUAL:
          return rejectionCount !== value;

        default:
          return false;
      }
    },

    peers: function (item: AnyObject, value: AnyValue, type: string) {
      const seeders = item.seeders || 0;
      const leechers = item.leechers || 0;
      const peers = seeders + leechers;

      switch (type) {
        case filterTypes.EQUAL:
          return peers === value;

        case filterTypes.GREATER_THAN:
          return peers > value;

        case filterTypes.GREATER_THAN_OR_EQUAL:
          return peers >= value;

        case filterTypes.LESS_THAN:
          return peers < value;

        case filterTypes.LESS_THAN_OR_EQUAL:
          return peers <= value;

        case filterTypes.NOT_EQUAL:
          return peers !== value;

        default:
          return false;
      }
    },
  },

  filterBuilderProps: [
    {
      name: 'title',
      label: () => translate('Title'),
      type: filterBuilderTypes.STRING,
    },
    {
      name: 'age',
      label: () => translate('Age'),
      type: filterBuilderTypes.NUMBER,
    },
    {
      name: 'protocol',
      label: () => translate('Protocol'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.PROTOCOL,
    },
    {
      name: 'indexerId',
      label: () => translate('Indexer'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.INDEXER,
    },
    {
      name: 'size',
      label: () => translate('Size'),
      type: filterBuilderTypes.NUMBER,
      valueType: filterBuilderValueTypes.BYTES,
    },
    {
      name: 'seeders',
      label: () => translate('Seeders'),
      type: filterBuilderTypes.NUMBER,
    },
    {
      name: 'peers',
      label: () => translate('Peers'),
      type: filterBuilderTypes.NUMBER,
    },
    {
      name: 'quality',
      label: () => translate('Quality'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.QUALITY,
    },
    {
      name: 'languages',
      label: () => translate('Languages'),
      type: filterBuilderTypes.ARRAY,
      optionsSelector: function (items: AnyObject[]) {
        const genreList = items.reduce(
          (acc: FilterBuilderPropOption[], release) => {
            release.languages.forEach((language: Language) => {
              acc.push({
                id: language.name,
                name: language.name,
              });
            });

            return acc;
          },
          []
        );

        return genreList.sort(sortByProp('name'));
      },
    },
    {
      name: 'customFormatScore',
      label: () => translate('CustomFormatScore'),
      type: filterBuilderTypes.NUMBER,
    },
    {
      name: 'rejectionCount',
      label: () => translate('RejectionCount'),
      type: filterBuilderTypes.NUMBER,
    },
    {
      name: 'fullSeason',
      label: () => translate('SeasonPack'),
      type: filterBuilderTypes.EXACT,
      valueType: filterBuilderValueTypes.BOOL,
    },
  ],

  episode: {
    selectedFilterKey: 'all',
  },

  season: {
    selectedFilterKey: 'season-pack',
  },
};

export const persistState = [
  'releases.episode.selectedFilterKey',
  'releases.episode.customFilters',
  'releases.season.selectedFilterKey',
  'releases.season.customFilters',
];

//
// Actions Types

export const FETCH_RELEASES = 'releases/fetchReleases';
export const CANCEL_FETCH_RELEASES = 'releases/cancelFetchReleases';
export const SET_RELEASES_SORT = 'releases/setReleasesSort';
export const CLEAR_RELEASES = 'releases/clearReleases';
export const GRAB_RELEASE = 'releases/grabRelease';
export const UPDATE_RELEASE = 'releases/updateRelease';
export const SET_EPISODE_RELEASES_FILTER = 'releases/setEpisodeReleasesFilter';
export const SET_SEASON_RELEASES_FILTER = 'releases/setSeasonReleasesFilter';

//
// Action Creators

export const fetchReleases = createThunk(FETCH_RELEASES);
export const cancelFetchReleases = createThunk(CANCEL_FETCH_RELEASES);
export const setReleasesSort = createAction(SET_RELEASES_SORT);
export const clearReleases = createAction(CLEAR_RELEASES);
export const grabRelease = createThunk(GRAB_RELEASE);
export const updateRelease = createAction(UPDATE_RELEASE);
export const setEpisodeReleasesFilter = createAction(
  SET_EPISODE_RELEASES_FILTER
);
export const setSeasonReleasesFilter = createAction(SET_SEASON_RELEASES_FILTER);

//
// Helpers

//
// Action Handlers

export const actionHandlers = handleThunks({
  [FETCH_RELEASES]: function (getState, payload, dispatch) {
    const searchId = createProgressId();
    const { searchTerm, ...requestPayload } = payload;

    dispatch(
      set({
        section,
        isFetching: true,
        searchStatusMessage: null,
        searchId,
        searchTerm: searchTerm ?? getState().releases.searchTerm,
      })
    );

    searchProgress.start(searchId, dispatch);

    const { request, abortRequest } = createAjaxRequest({
      url: '/release',
      data: {
        ...requestPayload,
        searchId,
        searchTerm,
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

  [CANCEL_FETCH_RELEASES]: function (_getState, _payload, dispatch) {
    searchProgress.stop(dispatch);

    if (abortCurrentRequest) {
      abortCurrentRequest = abortCurrentRequest() as unknown as null;
    }
  },

  [GRAB_RELEASE]: function (_getState, payload, dispatch) {
    const guid = payload.guid;

    dispatch(updateRelease({ guid, isGrabbing: true }));

    const promise = createAjaxRequest({
      url: '/release',
      method: 'POST',
      dataType: 'json',
      contentType: 'application/json',
      data: JSON.stringify(payload),
    }).request;

    promise.done((_data) => {
      dispatch(
        updateRelease({
          guid,
          isGrabbing: false,
          isGrabbed: true,
          grabError: null,
        })
      );
    });

    promise.fail((xhr) => {
      const grabError =
        (xhr.responseJSON && xhr.responseJSON.message) ||
        'Failed to add to download queue';

      dispatch(
        updateRelease({
          guid,
          isGrabbing: false,
          isGrabbed: false,
          grabError,
        })
      );
    });
  },
});

//
// Reducers

export const reducers = createHandleActions(
  {
    [CLEAR_RELEASES]: (state: AnyObject) => {
      const { episode, season, ...otherDefaultState } = defaultState;

      return Object.assign({}, state, otherDefaultState);
    },

    [UPDATE_RELEASE]: (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) => {
      const guid = payload.guid;
      const newState = Object.assign({}, state);
      const items = newState.items;
      const index = items.findIndex((item: AnyObject) => item.guid === guid);

      // Don't try to update if there isnt a matching item (the user closed the modal)

      if (index >= 0) {
        const item = Object.assign({}, items[index], payload);

        newState.items = [...items];
        newState.items.splice(index, 1, item);
      }

      return newState;
    },

    [SET_RELEASES_SORT]: createSetClientSideCollectionSortReducer(section),
    [SET_EPISODE_RELEASES_FILTER]:
      createSetClientSideCollectionFilterReducer(episodeSection),
    [SET_SEASON_RELEASES_FILTER]:
      createSetClientSideCollectionFilterReducer(seasonSection),
  },
  defaultState,
  section
);
