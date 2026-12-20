import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import { set } from '../baseActions';

function createFetchSchemaHandler(section: string, url: string) {
  return function (
    _getState: () => AppState,
    _payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    dispatch(set({ section, isSchemaFetching: true }));

    const promise = createAjaxRequest({
      url,
    }).request;

    promise.done((data) => {
      dispatch(
        set({
          section,
          isSchemaFetching: false,
          isSchemaPopulated: true,
          schemaError: null,
          schema: data,
        })
      );
    });

    promise.fail((xhr) => {
      dispatch(
        set({
          section,
          isSchemaFetching: false,
          isSchemaPopulated: true,
          schemaError: xhr,
        })
      );
    });
  };
}

export default createFetchSchemaHandler;
