import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import { set } from '../baseActions';

function createTestAllProvidersHandler(section: string, url: string) {
  return function (
    _getState: () => AppState,
    _payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    dispatch(set({ section, isTestingAll: true }));

    const ajaxOptions = {
      url: `${url}/testall`,
      method: 'POST',
      contentType: 'application/json',
      dataType: 'json',
    };

    const { request } = createAjaxRequest(ajaxOptions);

    request.done((_data) => {
      dispatch(
        set({
          section,
          isTestingAll: false,
          saveError: null,
        })
      );
    });

    request.fail((_xhr) => {
      dispatch(
        set({
          section,
          isTestingAll: false,
        })
      );
    });
  };
}

export default createTestAllProvidersHandler;
