import _ from 'lodash';
import React from 'react';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import { inputTypes } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';

function getType({
  type,
  selectOptionsProviderAction,
}: {
  type: string;
  selectOptionsProviderAction?: string;
}) {
  switch (type) {
    case 'captcha':
      return inputTypes.CAPTCHA;
    case 'checkbox':
      return inputTypes.CHECK;
    case 'device':
      return inputTypes.DEVICE;
    case 'keyValueList':
      return inputTypes.KEY_VALUE_LIST;
    case 'password':
      return inputTypes.PASSWORD;
    case 'number':
      return inputTypes.NUMBER;
    case 'path':
      return inputTypes.PATH;
    case 'filePath':
      return inputTypes.PATH;
    case 'select':
      if (selectOptionsProviderAction) {
        return inputTypes.DYNAMIC_SELECT;
      }
      return inputTypes.SELECT;
    case 'tag':
      return inputTypes.TEXT_TAG;
    case 'tagSelect':
      return inputTypes.TAG_SELECT;
    case 'textbox':
      return inputTypes.TEXT;
    case 'oAuth':
      return inputTypes.OAUTH;
    case 'rootFolder':
      return inputTypes.ROOT_FOLDER_SELECT;
    case 'qualityProfile':
      return inputTypes.QUALITY_PROFILE_SELECT;
    default:
      return inputTypes.TEXT;
  }
}

function getSelectValues(selectOptions?: SelectOptionsShape[]) {
  if (!selectOptions) {
    return;
  }

  return _.reduce(
    selectOptions,
    (result: { key: number; value: string; hint?: string }[], option) => {
      result.push({
        key: option.value,
        value: option.name,
        hint: option.hint,
      });

      return result;
    },
    []
  );
}

interface ProviderFieldFormGroupProps {
  advancedSettings: boolean;
  name: string;
  label: string;
  helpText?: string;
  helpTextWarning?: string;
  helpLink?: string;
  placeholder?: string;
  value?: unknown;
  type: string;
  advanced: boolean;
  hidden?: string;
  pending?: boolean;
  errors: AnyObject[];
  warnings: AnyObject[];
  isDisabled?: boolean;
  provider?: string;
  providerData?: AnyObject;
  section?: string;
  order?: number;
  dataType?: string;
  isFloat?: boolean;
  selectOptions?: SelectOptionsShape[];
  selectOptionsProviderAction?: string;
  onChange(change: InputChanged): void;
}

function ProviderFieldFormGroup(props: ProviderFieldFormGroupProps) {
  const {
    advancedSettings,
    name,
    label,
    helpText,
    helpTextWarning,
    helpLink,
    placeholder,
    value,
    type,
    advanced,
    hidden,
    pending,
    errors,
    warnings,
    selectOptions,
    onChange,
    ...otherProps
  } = props;

  if (hidden === 'hidden' || (hidden === 'hiddenIfNotSet' && !value)) {
    return null;
  }

  return (
    <FormGroup advancedSettings={advancedSettings} isAdvanced={advanced}>
      <FormLabel>{label}</FormLabel>

      <FormInputGroup
        type={getType(props)}
        name={name}
        label={label}
        helpText={helpText}
        helpTextWarning={helpTextWarning}
        helpLink={helpLink}
        placeholder={placeholder}
        value={value}
        values={getSelectValues(selectOptions)}
        errors={errors}
        warnings={warnings}
        pending={pending}
        includeFiles={type === 'filePath' ? true : undefined}
        onChange={onChange}
        {...otherProps}
      />
    </FormGroup>
  );
}

interface SelectOptionsShape {
  name: string;
  value: number;
  hint?: string;
}

ProviderFieldFormGroup.defaultProps = {
  advancedSettings: false,
};

export default ProviderFieldFormGroup;
