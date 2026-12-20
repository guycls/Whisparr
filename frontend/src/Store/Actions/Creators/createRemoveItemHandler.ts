import { batchActions } from 'redux-batched-actions';
import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import param from 'Utilities/param';
import { removeItem, set } from '../baseActions';

function createRemoveItemHandler(section: string, url: string) {
  return function (
    _getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    const { id, queryParams } = payload;

    dispatch(set({ section, isDeleting: true }));

    const ajaxOptions = {
      url: `${url}/${id}?${param(queryParams, true)}`,
      method: 'DELETE',
    };

    const promise = createAjaxRequest(ajaxOptions).request;

    promise.done((_data) => {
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
  };
}

export default createRemoveItemHandler;
