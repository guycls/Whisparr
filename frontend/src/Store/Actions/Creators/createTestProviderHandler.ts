import _ from 'lodash';
import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import param from 'Utilities/param';
import getProviderState from 'Utilities/State/getProviderState';
import { set } from '../baseActions';

const abortCurrentRequests: Record<string, (() => void) | null> = {};
let lastTestData: AnyObject | null = null;

export function createCancelTestProviderHandler(section: string) {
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

function createTestProviderHandler(section: string, url: string) {
  return function (
    getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    dispatch(set({ section, isTesting: true }));

    const { queryParams = {}, ...otherPayload } = payload;

    const testData = getProviderState({ ...otherPayload }, getState, section);
    const params = { ...queryParams };

    // If the user is re-testing the same provider without changes
    // force it to be tested.

    if (_.isEqual(testData, lastTestData)) {
      params.forceTest = true;
    }

    lastTestData = testData;

    const ajaxOptions = {
      url: `${url}/test?${param(params, true)}`,
      method: 'POST',
      contentType: 'application/json',
      dataType: 'json',
      data: JSON.stringify(testData),
    };

    const { request, abortRequest } = createAjaxRequest(ajaxOptions);

    abortCurrentRequests[section] = abortRequest;

    request.done((_data) => {
      lastTestData = null;

      dispatch(
        set({
          section,
          isTesting: false,
          saveError: null,
        })
      );
    });

    request.fail((xhr) => {
      dispatch(
        set({
          section,
          isTesting: false,
          saveError: xhr.aborted ? null : xhr,
        })
      );
    });
  };
}

export default createTestProviderHandler;
