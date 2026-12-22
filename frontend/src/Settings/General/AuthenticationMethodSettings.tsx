import React from 'react';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import { inputTypes } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';

interface AuthenticationField {
  name: string;
  label: string;
  type: string;
  helpText?: string;
  // Shown when validation warnings are on and the field is empty
  requiredWarning?: string;
}

const formsFields: AuthenticationField[] = [
  {
    name: 'username',
    label: 'Username',
    type: inputTypes.TEXT,
    requiredWarning: 'AuthenticationRequiredUsernameHelpTextWarning',
  },
  {
    name: 'password',
    label: 'Password',
    type: inputTypes.PASSWORD,
    requiredWarning: 'AuthenticationRequiredPasswordHelpTextWarning',
  },
  {
    name: 'passwordConfirmation',
    label: 'PasswordConfirmation',
    type: inputTypes.PASSWORD,
    requiredWarning:
      'AuthenticationRequiredPasswordConfirmationHelpTextWarning',
  },
];

const oidcFields: AuthenticationField[] = [
  {
    name: 'oidcAuthority',
    label: 'OidcAuthority',
    type: inputTypes.TEXT,
    helpText: 'OidcAuthorityHelpText',
    requiredWarning: 'AuthenticationRequiredOidcAuthorityHelpTextWarning',
  },
  {
    name: 'oidcClientId',
    label: 'OidcClientId',
    type: inputTypes.TEXT,
    helpText: 'OidcClientIdHelpText',
    requiredWarning: 'AuthenticationRequiredOidcClientIdHelpTextWarning',
  },
  {
    name: 'oidcClientSecret',
    label: 'OidcClientSecret',
    type: inputTypes.PASSWORD,
    helpText: 'OidcClientSecretHelpText',
    requiredWarning: 'AuthenticationRequiredOidcClientSecretHelpTextWarning',
  },
  {
    name: 'oidcUserIdentifier',
    label: 'OidcUserIdentifier',
    type: inputTypes.TEXT,
    helpText: 'OidcUserIdentifierHelpText',
    requiredWarning: 'AuthenticationRequiredOidcUserIdentifierHelpTextWarning',
  },
  {
    name: 'oidcScopes',
    label: 'OidcScopes',
    type: inputTypes.TEXT,
    helpText: 'OidcScopesHelpText',
  },
];

interface AuthenticationMethodSettingsProps {
  settings: AnyObject;
  showValidationWarnings?: boolean;
  onInputChange(change: InputChanged): void;
}

function AuthenticationMethodSettings(
  props: AuthenticationMethodSettingsProps
) {
  const { settings, showValidationWarnings = false, onInputChange } = props;

  let fields: AuthenticationField[] = [];

  switch (settings.authenticationMethod?.value) {
    case 'forms':
      fields = formsFields;
      break;
    case 'oidc':
      fields = oidcFields;
      break;
    default:
      return null;
  }

  return (
    <>
      {fields.map(({ name, label, type, helpText, requiredWarning }) => {
        const setting = settings[name];
        const showWarning =
          showValidationWarnings && requiredWarning && !setting?.value;

        return (
          <FormGroup key={name}>
            <FormLabel>{translate(label)}</FormLabel>

            <FormInputGroup
              type={type}
              name={name}
              helpText={helpText ? translate(helpText) : undefined}
              helpTextWarning={
                showWarning ? translate(requiredWarning) : undefined
              }
              onChange={onInputChange}
              {...setting}
            />
          </FormGroup>
        );
      })}
    </>
  );
}

export default AuthenticationMethodSettings;
