import _ from 'lodash';
import { AnyObject } from 'typings/dynamic';
import getSectionState from 'Utilities/State/getSectionState';
import updateSectionState from 'Utilities/State/updateSectionState';

type SchemaDefaults = AnyObject | ((selectedSchema: AnyObject) => AnyObject);

function applySchemaDefaults(
  selectedSchema: AnyObject,
  schemaDefaults?: SchemaDefaults
) {
  if (!schemaDefaults) {
    return selectedSchema;
  } else if (_.isFunction(schemaDefaults)) {
    return schemaDefaults(selectedSchema);
  }

  return Object.assign(selectedSchema, schemaDefaults);
}

function selectProviderSchema(
  state: AnyObject,
  section: string,
  payload: AnyObject,
  schemaDefaults?: SchemaDefaults
) {
  const newState = getSectionState(state, section);

  const { implementation, presetName } = payload;

  const selectedImplementation = _.find(newState.schema as AnyObject[], {
    implementation,
  }) as AnyObject;

  const selectedSchema = presetName
    ? (_.find(selectedImplementation.presets as AnyObject[], {
        name: presetName,
      }) as AnyObject)
    : selectedImplementation;

  newState.selectedSchema = applySchemaDefaults(
    _.cloneDeep(selectedSchema),
    schemaDefaults
  );

  return updateSectionState(state, section, newState);
}

export default selectProviderSchema;
