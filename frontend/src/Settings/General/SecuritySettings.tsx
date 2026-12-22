import React, { Component } from 'react';
import FieldSet from 'Components/FieldSet';
import FormGroup from 'Components/Form/FormGroup';
import FormInputButton from 'Components/Form/FormInputButton';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Icon from 'Components/Icon';
import ClipboardButton from 'Components/Link/ClipboardButton';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import { icons, inputTypes, kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import AuthenticationMethodSettings from './AuthenticationMethodSettings';

export const authenticationMethodOptions = [
  {
    key: 'none',
    get value() {
      return translate('None');
    },
    isDisabled: true,
  },
  {
    key: 'external',
    get value() {
      return translate('External');
    },
    isHidden: true,
  },
  {
    key: 'oidc',
    get value() {
      return translate('Oidc');
    },
  },
  {
    // Basic authentication was removed; keep the key so an old setting still shows
    key: 'basic',
    get value() {
      return translate('AuthBasic');
    },
    isDisabled: true,
    isHidden: true,
  },
  {
    key: 'forms',
    get value() {
      return translate('AuthForm');
    },
  },
];

export const authenticationRequiredOptions = [
  {
    key: 'enabled',
    get value() {
      return translate('Enabled');
    },
  },
  {
    key: 'disabledForLocalAddresses',
    get value() {
      return translate('DisabledForLocalAddresses');
    },
  },
  {
    key: 'disabledForLocalhost',
    get value() {
      return translate('DisabledForLocalhost');
    },
  },
];

const certificateValidationOptions = [
  {
    key: 'enabled',
    get value() {
      return translate('Enabled');
    },
  },
  {
    key: 'disabledForLocalAddresses',
    get value() {
      return translate('DisabledForLocalAddresses');
    },
  },
  {
    key: 'disabled',
    get value() {
      return translate('Disabled');
    },
  },
];

interface SecuritySettingsProps {
  settings: AnyObject;
  isResettingApiKey: boolean;
  onInputChange(change: InputChanged): void;
  onConfirmResetApiKey(): void;
}

interface SecuritySettingsState {
  isConfirmApiKeyResetModalOpen: boolean;
}

class SecuritySettings extends Component<
  SecuritySettingsProps,
  SecuritySettingsState
> {
  //
  // Lifecycle

  constructor(props: SecuritySettingsProps, context: unknown) {
    super(props, context);

    this.state = {
      isConfirmApiKeyResetModalOpen: false,
    };
  }

  //
  // Listeners

  onApikeyFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    event.target.select();
  };

  onResetApiKeyPress = () => {
    this.setState({ isConfirmApiKeyResetModalOpen: true });
  };

  onConfirmResetApiKey = () => {
    this.setState({ isConfirmApiKeyResetModalOpen: false });
    this.props.onConfirmResetApiKey();
  };

  onCloseResetApiKeyModal = () => {
    this.setState({ isConfirmApiKeyResetModalOpen: false });
  };

  //
  // Render

  render() {
    const { settings, isResettingApiKey, onInputChange } = this.props;

    const {
      authenticationMethod,
      authenticationRequired,
      apiKey,
      certificateValidation,
      trustedNetworks,
    } = settings;

    const authenticationEnabled =
      authenticationMethod && authenticationMethod.value !== 'none';

    return (
      <FieldSet legend={translate('Security')}>
        <FormGroup>
          <FormLabel>{translate('Authentication')}</FormLabel>

          <FormInputGroup
            type={inputTypes.SELECT}
            name="authenticationMethod"
            values={authenticationMethodOptions}
            helpText={translate('AuthenticationMethodHelpText', {
              appName: 'Whisparr',
            })}
            helpTextWarning={translate('AuthenticationRequiredWarning', {
              appName: 'Whisparr',
            })}
            onChange={onInputChange}
            {...authenticationMethod}
          />
        </FormGroup>

        {authenticationEnabled ? (
          <FormGroup>
            <FormLabel>{translate('AuthenticationRequired')}</FormLabel>

            <FormInputGroup
              type={inputTypes.SELECT}
              name="authenticationRequired"
              values={authenticationRequiredOptions}
              helpText={translate('AuthenticationRequiredHelpText')}
              onChange={onInputChange}
              {...authenticationRequired}
            />
          </FormGroup>
        ) : null}

        <AuthenticationMethodSettings
          settings={settings}
          onInputChange={onInputChange}
        />

        <FormGroup>
          <FormLabel>{translate('ApiKey')}</FormLabel>

          <FormInputGroup
            type={inputTypes.TEXT}
            name="apiKey"
            readOnly={true}
            helpTextWarning={translate('RestartRequiredHelpTextWarning')}
            buttons={[
              <ClipboardButton
                key="copy"
                value={apiKey.value}
                kind={kinds.DEFAULT}
              />,

              <FormInputButton
                key="reset"
                kind={kinds.DANGER}
                onPress={this.onResetApiKeyPress}
              >
                <Icon name={icons.REFRESH} isSpinning={isResettingApiKey} />
              </FormInputButton>,

              <FormInputButton
                key="docs"
                to={`${window.Whisparr.urlBase}/docs`}
                target="_blank"
                noRouter={true}
                title={translate('ApiDocumentation')}
              >
                <Icon name={icons.WIKI} />
              </FormInputButton>,
            ]}
            onChange={onInputChange}
            onFocus={this.onApikeyFocus}
            {...apiKey}
          />
        </FormGroup>

        <FormGroup>
          <FormLabel>{translate('CertificateValidation')}</FormLabel>

          <FormInputGroup
            type={inputTypes.SELECT}
            name="certificateValidation"
            values={certificateValidationOptions}
            helpText={translate('CertificateValidationHelpText')}
            onChange={onInputChange}
            {...certificateValidation}
          />
        </FormGroup>

        {trustedNetworks ? (
          <FormGroup>
            <FormLabel>{translate('TrustedNetworks')}</FormLabel>

            <FormInputGroup
              type={inputTypes.TEXT}
              name="trustedNetworks"
              helpText={translate('TrustedNetworksHelpText')}
              helpTextWarning={translate('RestartRequiredHelpTextWarning')}
              onChange={onInputChange}
              {...trustedNetworks}
            />
          </FormGroup>
        ) : null}

        <ConfirmModal
          isOpen={this.state.isConfirmApiKeyResetModalOpen}
          kind={kinds.DANGER}
          title={translate('ResetAPIKey')}
          message={translate('ResetAPIKeyMessageText')}
          confirmLabel={translate('Reset')}
          onConfirm={this.onConfirmResetApiKey}
          onCancel={this.onCloseResetApiKeyModal}
        />
      </FieldSet>
    );
  }
}

export default SecuritySettings;
