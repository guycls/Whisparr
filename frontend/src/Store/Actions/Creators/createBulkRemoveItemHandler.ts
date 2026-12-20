import { batchActions } from 'redux-batched-actions';
import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import { removeItem, set } from '../baseActions';

function createBulkRemoveItemHandler(section: string, url: string) {
  return function (
    _getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    const { ids } = payload;

    dispatch(set({ section, isDeleting: true }));

    const ajaxOptions = {
      url: `${url}`,
      method: 'DELETE',
      data: JSON.stringify(payload),
      dataType: 'json',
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

          ...ids.map((id: number) => {
            return removeItem({ section, id });
          }),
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

export default createBulkRemoveItemHandler;
