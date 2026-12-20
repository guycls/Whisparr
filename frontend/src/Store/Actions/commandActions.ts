import { batchActions } from 'redux-batched-actions';
import Command from 'Commands/Command';
import { messageTypes } from 'Helpers/Props';
import { createThunk, handleThunks } from 'Store/thunks';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { isCommandExecuting, isSameCommand } from 'Utilities/Command';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import param from 'Utilities/param';
import { hideMessage, showMessage } from './appActions';
import { removeItem, set, updateItem } from './baseActions';
import createFetchHandler from './Creators/createFetchHandler';
import createHandleActions from './Creators/createHandleActions';

//
// Variables

export const section = 'commands';

let lastCommand: AnyObject | null = null;
let lastCommandTimeout: ReturnType<typeof setTimeout> | null = null;
const removeCommandTimeoutIds: AnyObject = {};
const commandFinishedCallbacks: AnyObject = {};

//
// State

export const defaultState = {
  isFetching: false,
  isPopulated: false,
  error: null,
  items: [],
  handlers: {},
};

//
// Actions Types

export const FETCH_COMMANDS = 'commands/fetchCommands';
export const EXECUTE_COMMAND = 'commands/executeCommand';
export const CANCEL_COMMAND = 'commands/cancelCommand';
export const ADD_COMMAND = 'commands/addCommand';
export const UPDATE_COMMAND = 'commands/updateCommand';
export const FINISH_COMMAND = 'commands/finishCommand';
export const REMOVE_COMMAND = 'commands/removeCommand';

//
// Action Creators

export const fetchCommands = createThunk(FETCH_COMMANDS);
export const executeCommand = createThunk(EXECUTE_COMMAND);
export const cancelCommand = createThunk(CANCEL_COMMAND);
export const addCommand = createThunk(ADD_COMMAND);
export const updateCommand = createThunk(UPDATE_COMMAND);
export const finishCommand = createThunk(FINISH_COMMAND);
export const removeCommand = createThunk(REMOVE_COMMAND);

//
// Helpers

function showCommandMessage(payload: AnyObject, dispatch: ThunkDispatch) {
  const { id, name, trigger, message, body = {}, status } = payload;

  const { sendUpdatesToClient, suppressMessages } = body;

  if (!message || !body || !sendUpdatesToClient || suppressMessages) {
    return;
  }

  let type = messageTypes.INFO;
  let hideAfter = 0;

  if (status === 'completed') {
    type = messageTypes.SUCCESS;
    hideAfter = 4;
  } else if (status === 'failed') {
    type = messageTypes.ERROR;
    hideAfter = trigger === 'manual' ? 10 : 4;
  }

  dispatch(
    showMessage({
      id,
      name,
      message,
      type,
      hideAfter,
    })
  );
}

function scheduleRemoveCommand(command: Command, dispatch: ThunkDispatch) {
  const { id, status } = command;

  if (status === 'queued') {
    return;
  }

  const timeoutId = removeCommandTimeoutIds[id];

  if (timeoutId) {
    clearTimeout(timeoutId);
  }

  removeCommandTimeoutIds[id] = setTimeout(() => {
    // A long running command can go without an update for this long
    if (!isCommandExecuting(command)) {
      dispatch(removeCommand({ id }));
    }

    dispatch(hideMessage({ id }));

    delete removeCommandTimeoutIds[id];
  }, 60000 * 5);
}

export function executeCommandHelper(
  payload: AnyObject,
  dispatch: ThunkDispatch
) {
  // TODO: show a message for the user
  if (lastCommand && isSameCommand(lastCommand, payload)) {
    console.warn(
      'Please wait at least 5 seconds before running this command again'
    );
  }

  lastCommand = payload;

  // clear last command after 5 seconds.
  if (lastCommandTimeout) {
    clearTimeout(lastCommandTimeout);
  }

  lastCommandTimeout = setTimeout(() => {
    lastCommand = null;
  }, 5000);

  const { commandFinished, ...requestPayload } = payload;

  const promise = createAjaxRequest({
    url: '/command',
    method: 'POST',
    data: JSON.stringify(requestPayload),
    dataType: 'json',
  }).request;

  return promise.then((data) => {
    if (commandFinished) {
      commandFinishedCallbacks[data.id] = commandFinished;
    }

    dispatch(addCommand(data));

    return data;
  });
}

//
// Action Handlers

export const actionHandlers = handleThunks({
  [FETCH_COMMANDS]: createFetchHandler('commands', '/command'),

  [EXECUTE_COMMAND]: function (_getState, payload, dispatch) {
    executeCommandHelper(payload, dispatch);
  },

  [CANCEL_COMMAND]: function (_getState, payload, dispatch) {
    const { id, status, queryParams } = payload;

    dispatch(set({ section, isDeleting: true }));

    const ajaxOptions = {
      url: `/command/${id}?${param(queryParams, true)}`,
      method: 'DELETE',
    };

    const promise = createAjaxRequest(ajaxOptions).request;

    promise.done(() => {
      if (status === 'started') {
        dispatch(
          batchActions([
            set({
              section,
              isDeleting: false,
              deleteError: null,
            }),

            updateItem({
              section,
              id,
              isCancelling: true,
            }),
          ])
        );
      } else {
        dispatch(
          batchActions([
            set({
              section,
              isDeleting: false,
              deleteError: null,
            }),

            removeItem({ section, id }),
          ])
        );
      }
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

    return promise;
  },

  [ADD_COMMAND]: function (_getState, payload, dispatch) {
    dispatch(updateItem({ section: 'commands', ...payload }));
  },

  [UPDATE_COMMAND]: function (getState, payload, dispatch) {
    const existing = getState().commands.items.find(
      (command) => command.id === payload.id
    );

    dispatch(
      updateItem({
        section: 'commands',
        ...payload,
        isCancelling: existing?.isCancelling ?? false,
      })
    );

    showCommandMessage(payload, dispatch);
    scheduleRemoveCommand(payload, dispatch);
  },

  [FINISH_COMMAND]: function (getState, payload, dispatch) {
    const state = getState();
    const handlers = state.commands.handlers;

    Object.keys(handlers).forEach((key) => {
      const handler = handlers[key];

      if (handler.name === payload.name) {
        dispatch(handler.handler(payload));
      }
    });

    const commandFinished = commandFinishedCallbacks[payload.id];

    if (commandFinished) {
      commandFinished(payload);
    }

    delete commandFinishedCallbacks[payload.id];

    dispatch(
      updateItem({
        section: 'commands',
        ...payload,
        isCancelling: false,
      })
    );
    scheduleRemoveCommand(payload, dispatch);
    showCommandMessage(payload, dispatch);
  },

  [REMOVE_COMMAND]: function (_getState, payload, dispatch) {
    dispatch(removeItem({ section: 'commands', ...payload }));
  },
});

//
// Reducers

export const reducers = createHandleActions({}, defaultState, section);
