import _ from 'lodash';
import { createAction } from 'redux-actions';
import { batchActions } from 'redux-batched-actions';
import { DELETE_EPISODE_FILES as DELETE_EPISODE_FILES_COMMAND } from 'Commands/commandNames';
import episodeEntities from 'Episode/episodeEntities';
import { createThunk, handleThunks } from 'Store/thunks';
import { AnyObject } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import { set, updateItem } from './baseActions';
import { addCommand } from './commandActions';
import createFetchHandler from './Creators/createFetchHandler';
import createHandleActions from './Creators/createHandleActions';
import createRemoveItemHandler from './Creators/createRemoveItemHandler';

//
// Variables

export const section = 'episodeFiles';

//
// State

export const defaultState = {
  isFetching: false,
  isPopulated: false,
  error: null,
  isDeleting: false,
  deleteError: null,
  isSaving: false,
  saveError: null,
  items: [],
};

//
// Actions Types

export const FETCH_EPISODE_FILE = 'episodeFiles/fetchEpisodeFile';
export const FETCH_EPISODE_FILES = 'episodeFiles/fetchEpisodeFiles';
export const REFRESH_SERIES_EPISODE_FILES =
  'episodeFiles/refreshSeriesEpisodeFiles';
export const DELETE_EPISODE_FILE = 'episodeFiles/deleteEpisodeFile';
export const DELETE_EPISODE_FILES = 'episodeFiles/deleteEpisodeFiles';
export const UPDATE_EPISODE_FILES = 'episodeFiles/updateEpisodeFiles';
export const CLEAR_EPISODE_FILES = 'episodeFiles/clearEpisodeFiles';

//
// Action Creators

export const fetchEpisodeFile = createThunk(FETCH_EPISODE_FILE);
export const fetchEpisodeFiles = createThunk(FETCH_EPISODE_FILES);
export const refreshSeriesEpisodeFiles = createThunk(
  REFRESH_SERIES_EPISODE_FILES
);
export const deleteEpisodeFile = createThunk(DELETE_EPISODE_FILE);
export const deleteEpisodeFiles = createThunk(DELETE_EPISODE_FILES);
export const updateEpisodeFiles = createThunk(UPDATE_EPISODE_FILES);
export const clearEpisodeFiles = createAction(CLEAR_EPISODE_FILES);

//
// Helpers

const deleteEpisodeFileHelper = createRemoveItemHandler(
  section,
  '/episodeFile'
);

//
// Action Handlers

const fetchEpisodeFilesHandler = createFetchHandler(section, '/episodeFile');
let episodeFileRefreshId = 0;

export const actionHandlers = handleThunks({
  [FETCH_EPISODE_FILE]: createFetchHandler(section, '/episodeFile'),
  [FETCH_EPISODE_FILES]: function (getState, payload, dispatch) {
    episodeFileRefreshId += 1;
    const refreshId = episodeFileRefreshId;

    fetchEpisodeFilesHandler(
      getState,
      {
        ...payload,
        refreshId,
        isCurrent: (id: number) => id === episodeFileRefreshId,
      },
      dispatch
    );
  },

  [REFRESH_SERIES_EPISODE_FILES]: function (getState, payload, dispatch) {
    episodeFileRefreshId += 1;
    const refreshId = episodeFileRefreshId;

    fetchEpisodeFilesHandler(
      getState,
      {
        seriesId: payload.seriesId,
        reconcile: true,
        refreshId,
        isCurrent: (id: number) => id === episodeFileRefreshId,
      },
      dispatch
    );
  },

  [DELETE_EPISODE_FILE]: function (getState, payload, dispatch) {
    const { id: episodeFileId, episodeEntity = episodeEntities.EPISODES } =
      payload;

    const episodeSection = _.last(episodeEntity.split('.'));
    const deletePromise = deleteEpisodeFileHelper(getState, payload, dispatch);

    deletePromise.done(() => {
      const episodes = getState().episodes.items;
      const episodesWithRemovedFiles = _.filter(episodes, { episodeFileId });

      dispatch(
        batchActions([
          ...episodesWithRemovedFiles.map((episode) => {
            return updateItem({
              section: episodeSection,
              ...episode,
              episodeFileId: 0,
              hasFile: false,
            });
          }),
        ])
      );
    });
  },

  [DELETE_EPISODE_FILES]: function (_getState, payload, dispatch) {
    const { episodeFileIds } = payload;

    dispatch(set({ section, isDeleting: true }));

    const promise = createAjaxRequest({
      url: '/command',
      method: 'POST',
      dataType: 'json',
      data: JSON.stringify({
        name: DELETE_EPISODE_FILES_COMMAND,
        episodeFileIds,
      }),
    }).request;

    promise.done((data) => {
      dispatch(addCommand(data));
      dispatch(
        set({
          section,
          isDeleting: false,
          deleteError: null,
        })
      );
    });

    promise.fail((xhr) => {
      dispatch(
        set({
          section,
          isDeleting: false,
          deleteError: xhr,
        })
      );
    });
  },

  [UPDATE_EPISODE_FILES]: function (_getState, payload, dispatch) {
    const { files } = payload;

    dispatch(set({ section, isSaving: true }));

    const requestData = files;

    const promise = createAjaxRequest({
      url: '/episodeFile/bulk',
      method: 'PUT',
      dataType: 'json',
      data: JSON.stringify(requestData),
    }).request;

    promise.done((data) => {
      dispatch(
        batchActions([
          ...files.map((file: AnyObject) => {
            const id = file.id;
            const props: AnyObject = {};
            const episodeFile = data.find((f: AnyObject) => f.id === id);

            props.qualityCutoffNotMet = episodeFile.qualityCutoffNotMet;
            props.customFormats = episodeFile.customFormats;
            props.customFormatScore = episodeFile.customFormatScore;
            props.languages = file.languages;
            props.quality = file.quality;
            props.releaseGroup = file.releaseGroup;
            props.indexerFlags = file.indexerFlags;

            return updateItem({
              section,
              id,
              ...props,
            });
          }),

          set({
            section,
            isSaving: false,
            saveError: null,
          }),
        ])
      );
    });

    promise.fail((xhr) => {
      dispatch(
        set({
          section,
          isSaving: false,
          saveError: xhr,
        })
      );
    });
  },
});

//
// Reducers

export const reducers = createHandleActions(
  {
    [CLEAR_EPISODE_FILES]: (state: AnyObject) => {
      return Object.assign({}, state, defaultState);
    },
  },
  defaultState,
  section
);
