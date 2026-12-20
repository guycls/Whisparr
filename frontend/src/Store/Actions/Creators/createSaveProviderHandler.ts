import _ from 'lodash';
import { batchActions } from 'redux-batched-actions';
import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import param from 'Utilities/param';
import getProviderState from 'Utilities/State/getProviderState';
import { set, updateItem } from '../baseActions';

const abortCurrentRequests: Record<string, (() => void) | null> = {};
let lastSaveData: AnyObject | null = null;

export function createCancelSaveProviderHandler(section: string) {
  return function (
    _getState: () => AppState,
    _payload: AnyObject,
    _dispatch: ThunkDispatch
  ) {
    if (abortCurrentRequests[section]) {
      (abortCurrentRequests[section] as () => void)();
      abortCurrentRequests[section] = null;
    }
  };
}

function createSaveProviderHandler(
  section: string,
  url: string,
  _options = {}
) {
  return function (
    getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    dispatch(set({ section, isSaving: true }));

    const { id, queryParams = {}, ...otherPayload } = payload;

    const saveData = getProviderState(
      { id, ...otherPayload },
      getState,
      section
    );
    const requestUrl = id ? `${url}/${id}` : url;
    const params = { ...queryParams };

    // If the user is re-saving the same provider without changes
    // force it to be saved.

    if (_.isEqual(saveData, lastSaveData)) {
      params.forceSave = true;
    }

    lastSaveData = saveData;

    const ajaxOptions = {
      url: `${requestUrl}?${param(params, true)}`,
      method: id ? 'PUT' : 'POST',
      contentType: 'application/json',
      dataType: 'json',
      data: JSON.stringify(saveData),
    };

    const { request, abortRequest } = createAjaxRequest(ajaxOptions);

    abortCurrentRequests[section] = abortRequest;

    request.done((data) => {
      lastSaveData = null;

      dispatch(
        batchActions([
          updateItem({ section, ...data }),

          set({
            section,
            isSaving: false,
            saveError: null,
            pendingChanges: {},
          }),
        ])
      );
    });

    request.fail((xhr) => {
      dispatch(
        set({
          section,
          isSaving: false,
          saveError: xhr.aborted ? null : xhr,
        })
      );
    });
  };
}

export default createSaveProviderHandler;
