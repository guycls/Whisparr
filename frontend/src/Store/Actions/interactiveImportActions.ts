import moment from 'moment';
import { createAction } from 'redux-actions';
import { batchActions } from 'redux-batched-actions';
import { sortDirections } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import InteractiveImport from 'InteractiveImport/InteractiveImport';
import { createThunk, handleThunks } from 'Store/thunks';
import { AnyObject } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import naturalExpansion from 'Utilities/String/naturalExpansion';
import { set, update, updateItem } from './baseActions';
import createHandleActions from './Creators/createHandleActions';
import createSetClientSideCollectionSortReducer from './Creators/Reducers/createSetClientSideCollectionSortReducer';

//
// Variables

export const section = 'interactiveImport';

let abortCurrentRequest: (() => void) | null = null;
let currentIds: number[] = [];

const MAXIMUM_RECENT_FOLDERS = 10;

//
// State

export const defaultState = {
  isFetching: false,
  isPopulated: false,
  error: null,
  items: [],
  originalItems: [],
  sortKey: 'relativePath',
  sortDirection: sortDirections.ASCENDING,
  recentFolders: [],
  importMode: 'chooseImportMode',
  sortPredicates: {
    relativePath: function (item: AnyObject, _direction: SortDirection) {
      const relativePath = item.relativePath;

      return naturalExpansion(relativePath.toLowerCase());
    },

    series: function (item: AnyObject, _direction: SortDirection) {
      const series = item.series;

      return series ? series.sortTitle : '';
    },

    quality: function (item: AnyObject, _direction: SortDirection) {
      return item.qualityWeight || 0;
    },

    customFormats: function (item: AnyObject, _direction: SortDirection) {
      return item.customFormatScore;
    },
  },
};

export const persistState = [
  'interactiveImport.sortKey',
  'interactiveImport.sortDirection',
  'interactiveImport.recentFolders',
  'interactiveImport.importMode',
];

//
// Actions Types

export const FETCH_INTERACTIVE_IMPORT_ITEMS =
  'interactiveImport/fetchInteractiveImportItems';
export const REPROCESS_INTERACTIVE_IMPORT_ITEMS =
  'interactiveImport/reprocessInteractiveImportItems';
export const SET_INTERACTIVE_IMPORT_SORT =
  'interactiveImport/setInteractiveImportSort';
export const UPDATE_INTERACTIVE_IMPORT_ITEM =
  'interactiveImport/updateInteractiveImportItem';
export const UPDATE_INTERACTIVE_IMPORT_ITEMS =
  'interactiveImport/updateInteractiveImportItems';
export const CLEAR_INTERACTIVE_IMPORT =
  'interactiveImport/clearInteractiveImport';
export const ADD_RECENT_FOLDER = 'interactiveImport/addRecentFolder';
export const REMOVE_RECENT_FOLDER = 'interactiveImport/removeRecentFolder';
export const SET_INTERACTIVE_IMPORT_MODE =
  'interactiveImport/setInteractiveImportMode';

//
// Action Creators

export const fetchInteractiveImportItems = createThunk(
  FETCH_INTERACTIVE_IMPORT_ITEMS
);
export const reprocessInteractiveImportItems = createThunk(
  REPROCESS_INTERACTIVE_IMPORT_ITEMS
);
export const setInteractiveImportSort = createAction(
  SET_INTERACTIVE_IMPORT_SORT
);
export const updateInteractiveImportItem = createAction(
  UPDATE_INTERACTIVE_IMPORT_ITEM
);
export const updateInteractiveImportItems = createAction(
  UPDATE_INTERACTIVE_IMPORT_ITEMS
);
export const clearInteractiveImport = createAction(CLEAR_INTERACTIVE_IMPORT);
export const addRecentFolder = createAction(ADD_RECENT_FOLDER);
export const removeRecentFolder = createAction(REMOVE_RECENT_FOLDER);
export const setInteractiveImportMode = createAction(
  SET_INTERACTIVE_IMPORT_MODE
);

//
// Action Handlers
export const actionHandlers = handleThunks({
  [FETCH_INTERACTIVE_IMPORT_ITEMS]: function (_getState, payload, dispatch) {
    if (!payload.downloadId && !payload.folder) {
      dispatch(
        set({
          section,
          error: { message: '`downloadId` or `folder` is required.' },
        })
      );
      return;
    }

    dispatch(set({ section, isFetching: true }));

    const promise = createAjaxRequest({
      url: '/manualimport',
      data: payload,
    }).request;

    promise.done((data) => {
      dispatch(
        batchActions([
          update({ section, data }),

          set({
            section,
            isFetching: false,
            isPopulated: true,
            error: null,
            originalItems: data,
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
  },

  [REPROCESS_INTERACTIVE_IMPORT_ITEMS]: function (getState, payload, dispatch) {
    if (abortCurrentRequest) {
      abortCurrentRequest();
    }

    dispatch(
      batchActions([
        ...currentIds.map((id) =>
          updateItem({
            section,
            id,
            isReprocessing: false,
            updateOnly: true,
          })
        ),
        ...payload.ids.map((id: number) =>
          updateItem({
            section,
            id,
            isReprocessing: true,
            updateOnly: true,
          })
        ),
      ])
    );

    const items = getState()[section].items;

    const requestPayload = payload.ids.map((id: number) => {
      const item = items.find((i) => i.id === id) as InteractiveImport & {
        downloadId?: string;
      };

      return {
        id,
        path: item.path,
        seriesId: item.series ? item.series.id : undefined,
        seasonNumber: item.seasonNumber,
        episodeIds: (item.episodes || []).map((e) => e.id),
        quality: item.quality,
        languages: item.languages,
        releaseGroup: item.releaseGroup,
        indexerFlags: item.indexerFlags,
        downloadId: item.downloadId,
      };
    });

    const { request, abortRequest } = createAjaxRequest({
      method: 'POST',
      url: '/manualimport',
      contentType: 'application/json',
      data: JSON.stringify(requestPayload),
    });

    abortCurrentRequest = abortRequest;
    currentIds = payload.ids;

    request.done((data) => {
      dispatch(
        batchActions(
          data.map((item: AnyObject) =>
            updateItem({
              section,
              ...item,
              isReprocessing: false,
              updateOnly: true,
            })
          )
        )
      );
    });

    request.fail((xhr) => {
      if (xhr.aborted) {
        return;
      }

      dispatch(
        batchActions(
          payload.ids.map((id: number) =>
            updateItem({
              section,
              id,
              isReprocessing: false,
              updateOnly: true,
            })
          )
        )
      );
    });
  },
});

//
// Reducers

export const reducers = createHandleActions(
  {
    [UPDATE_INTERACTIVE_IMPORT_ITEM]: (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) => {
      const id = payload.id;
      const newState = Object.assign({}, state);
      const items = newState.items;
      const index = items.findIndex((item: AnyObject) => item.id === id);
      const item = Object.assign({}, items[index], payload);

      newState.items = [...items];
      newState.items.splice(index, 1, item);

      return newState;
    },

    [UPDATE_INTERACTIVE_IMPORT_ITEMS]: (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) => {
      const { ids, ...otherPayload } = payload;
      const newState = Object.assign({}, state);
      const items = [...newState.items];

      ids.forEach((id: number) => {
        const index = items.findIndex((item) => item.id === id);
        const item = Object.assign({}, items[index], otherPayload);

        items.splice(index, 1, item);
      });

      newState.items = items;

      return newState;
    },

    [ADD_RECENT_FOLDER]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      const folder = payload.folder;
      const recentFolder = { folder, lastUsed: moment().toISOString() };
      const recentFolders = [...state.recentFolders];
      const index = recentFolders.findIndex((r) => r.folder === folder);

      if (index > -1) {
        recentFolders.splice(index, 1);
      }

      recentFolders.push(recentFolder);

      const sliceIndex = Math.max(
        recentFolders.length - MAXIMUM_RECENT_FOLDERS,
        0
      );

      return Object.assign({}, state, {
        recentFolders: recentFolders.slice(sliceIndex),
      });
    },

    [REMOVE_RECENT_FOLDER]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      const folder = payload.folder;
      const recentFolders = [...state.recentFolders];
      const index = recentFolders.findIndex((r) => r.folder === folder);

      recentFolders.splice(index, 1);

      return Object.assign({}, state, { recentFolders });
    },

    [CLEAR_INTERACTIVE_IMPORT]: function (state: AnyObject) {
      const newState = {
        ...defaultState,
        recentFolders: state.recentFolders,
        importMode: state.importMode,
      };

      return newState;
    },

    [SET_INTERACTIVE_IMPORT_SORT]:
      createSetClientSideCollectionSortReducer(section),

    [SET_INTERACTIVE_IMPORT_MODE]: function (
      state: AnyObject,
      { payload }: { payload: AnyObject }
    ) {
      return Object.assign({}, state, { importMode: payload.importMode });
    },
  },
  defaultState,
  section
);
