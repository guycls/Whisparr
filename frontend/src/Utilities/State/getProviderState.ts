import _ from 'lodash';
import AppState from 'App/State/AppState';
import { AnyObject } from 'typings/dynamic';
import getSectionState from 'Utilities/State/getSectionState';

function getProviderState(
  payload: AnyObject,
  getState: () => AppState,
  section: string,
  keyValueOnly = true
) {
  const { id, ...otherPayload } = payload;

  const state = getSectionState(getState(), section, true);
  const pendingChanges = Object.assign({}, state.pendingChanges, otherPayload);
  const pendingFields = state.pendingChanges.fields || {};
  delete pendingChanges.fields;

  const item = id
    ? _.find(state.items, { id })
    : state.selectedSchema || state.schema || {};

  if (item.fields) {
    pendingChanges.fields = _.reduce(
      item.fields,
      (result: AnyObject[], field: AnyObject) => {
        const name = field.name;

        const value = pendingFields.hasOwnProperty(name)
          ? pendingFields[name]
          : field.value;

        // Only send the name and value to the server
        if (keyValueOnly) {
          result.push({
            name,
            value,
          });
        } else {
          result.push({
            ...field,
            value,
          });
        }

        return result;
      },
      []
    );
  }

  const result = Object.assign({}, item, pendingChanges);

  delete result.presets;

  return result;
}

export default getProviderState;
