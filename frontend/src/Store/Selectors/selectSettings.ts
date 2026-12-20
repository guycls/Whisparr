import _ from 'lodash';
import { Error } from 'App/State/AppSectionState';
import { AnyObject, AnyValue } from 'typings/dynamic';

function getValidationFailures(saveError?: Error | null): ValidationFailure[] {
  if (!saveError || saveError.status !== 400) {
    return [];
  }

  // The response is a list of failures for a 400
  return _.cloneDeep(saveError.responseJSON) as unknown as ValidationFailure[];
}

interface ValidationFailure {
  propertyName: string;
  errorMessage: string;
  infoLink?: string;
  detailedDescription?: string;
  isWarning?: boolean;
}

function mapFailure(failure: ValidationFailure) {
  return {
    message: failure.errorMessage,
    link: failure.infoLink,
    detailedMessage: failure.detailedDescription,
  };
}

// Callers pass the result of a lookup in the store, which finds the item in normal use
function selectSettings(
  item: AnyValue,
  pendingChanges: AnyObject,
  saveError?: Error | null
) {
  const validationFailures = getValidationFailures(saveError);

  // Merge all settings from the item along with pending
  // changes to ensure any settings that were not included
  // with the item are included.
  const allSettings: AnyObject = Object.assign({}, item, pendingChanges);

  const settings = _.reduce(
    allSettings,
    (result: AnyObject, _value, key) => {
      if (key === 'fields') {
        return result;
      }

      // Return a flattened value
      if (key === 'implementationName') {
        result.implementationName = item[key];

        return result;
      }

      const setting: AnyObject = {
        value: item[key],
        errors: _.map(
          _.remove(validationFailures, (failure) => {
            return (
              failure.propertyName.toLowerCase() === key.toLowerCase() &&
              !failure.isWarning
            );
          }),
          mapFailure
        ),

        warnings: _.map(
          _.remove(validationFailures, (failure) => {
            return (
              failure.propertyName.toLowerCase() === key.toLowerCase() &&
              failure.isWarning
            );
          }),
          mapFailure
        ),
      };

      if (pendingChanges.hasOwnProperty(key)) {
        setting.previousValue = setting.value;
        setting.value = pendingChanges[key];
        setting.pending = true;
      }

      result[key] = setting;
      return result;
    },
    {}
  );

  const fields = _.reduce(
    item.fields as AnyObject[],
    (result: AnyObject[], f: AnyObject) => {
      const field: AnyObject = Object.assign({ pending: false }, f);
      const hasPendingFieldChange =
        pendingChanges.fields &&
        pendingChanges.fields.hasOwnProperty(field.name);

      if (hasPendingFieldChange) {
        field.previousValue = field.value;
        field.value = pendingChanges.fields[field.name];
        field.pending = true;
      }

      field.errors = _.map(
        _.remove(validationFailures, (failure) => {
          return (
            failure.propertyName.toLowerCase() === field.name.toLowerCase() &&
            !failure.isWarning
          );
        }),
        mapFailure
      );

      field.warnings = _.map(
        _.remove(validationFailures, (failure) => {
          return (
            failure.propertyName.toLowerCase() === field.name.toLowerCase() &&
            failure.isWarning
          );
        }),
        mapFailure
      );

      result.push(field);
      return result;
    },
    []
  );

  if (fields.length) {
    settings.fields = fields;
  }

  const validationErrors = _.filter(validationFailures, (failure) => {
    return !failure.isWarning;
  });

  const validationWarnings = _.filter(validationFailures, (failure) => {
    return failure.isWarning as boolean;
  });

  return {
    settings,
    validationErrors,
    validationWarnings,
    hasPendingChanges: !_.isEmpty(pendingChanges),
    hasSettings: !_.isEmpty(settings),
    pendingChanges,
  };
}

export default selectSettings;
