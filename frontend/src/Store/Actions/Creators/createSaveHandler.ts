import { batchActions } from 'redux-batched-actions';
import AppState from 'App/State/AppState';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import getSectionState from 'Utilities/State/getSectionState';
import { set, update } from '../baseActions';

function createSaveHandler(section: string, url: string) {
  return function (
    getState: () => AppState,
    payload: AnyObject,
    dispatch: ThunkDispatch
  ) {
    dispatch(set({ section, isSaving: true }));

    const state = getSectionState(getState(), section, true);
    const saveData = Object.assign(
      {},
      state.item,
      state.pendingChanges,
      payload
    );

    const promise = createAjaxRequest({
      url,
      method: 'PUT',
      dataType: 'json',
      data: JSON.stringify(saveData),
    }).request;

    promise.done((data) => {
      dispatch(
        batchActions([
          update({ section, data }),

          set({
            section,
            isSaving: false,
            saveError: null,
            pendingChanges: {},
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
  };
}

export default createSaveHandler;
