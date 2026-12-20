import _ from 'lodash';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import selectSettings from 'Store/Selectors/selectSettings';
import { AnyObject } from 'typings/dynamic';

function selector(id: number | undefined, section: AnyObject) {
  if (!id) {
    const item = _.isArray(section.schema)
      ? section.selectedSchema
      : section.schema;
    const settings = selectSettings(
      Object.assign({ name: '' }, item),
      section.pendingChanges,
      section.saveError
    );

    const {
      isSchemaFetching: isFetching,
      isSchemaPopulated: isPopulated,
      schemaError: error,
      isSaving,
      saveError,
      isTesting,
      pendingChanges,
    } = section;

    return {
      isFetching,
      isPopulated,
      error,
      isSaving,
      saveError,
      isTesting,
      pendingChanges,
      ...(settings as Omit<typeof settings, 'pendingChanges'>),
      item: settings.settings,
    };
  }

  const {
    isFetching,
    isPopulated,
    error,
    isSaving,
    saveError,
    isTesting,
    pendingChanges,
  } = section;

  const settings = selectSettings(
    _.find(section.items, { id }),
    pendingChanges,
    saveError
  );

  return {
    isFetching,
    isPopulated,
    error,
    isSaving,
    saveError,
    isTesting,
    ...settings,
    item: settings.settings,
  };
}

export default function createProviderSettingsSelector(sectionName: string) {
  return createSelector(
    (_state: AppState, { id }: { id?: number }) => id,
    (state: AppState) =>
      (state.settings as AnyObject)[sectionName] as AnyObject,
    (id, section) => selector(id, section)
  );
}

export function createProviderSettingsSelectorHook(
  sectionName: string,
  id?: number
) {
  return createSelector(
    (state: AppState) =>
      (state.settings as AnyObject)[sectionName] as AnyObject,
    (section) => selector(id, section)
  );
}
