import { batchActions } from 'redux-batched-actions';
import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import { set, updateItem } from '../baseActions';

function createBulkEditItemHandler(section: string, url: string) {
  return function (
    _getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    dispatch(set({ section, isSaving: true }));

    const ajaxOptions = {
      url: `${url}`,
      method: 'PUT',
      data: JSON.stringify(payload),
      dataType: 'json',
    };

    const promise = createAjaxRequest(ajaxOptions).request;

    promise.done((data) => {
      dispatch(
        batchActions([
          set({
            section,
            isSaving: false,
            saveError: null,
          }),

          ...data.map((provider: AnyObject) => {
            const { ...propsToUpdate } = provider;

            return updateItem({
              id: provider.id,
              section,
              ...propsToUpdate,
            });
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

    return promise;
  };
}

export default createBulkEditItemHandler;
