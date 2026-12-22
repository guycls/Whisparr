import _ from 'lodash';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import Form from 'Components/Form/Form';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import { kinds } from 'Helpers/Props';
import SettingsToolbarConnector from 'Settings/SettingsToolbarConnector';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import AnalyticSettings from './AnalyticSettings';
import BackupSettings from './BackupSettings';
import HostSettings from './HostSettings';
import LoggingSettings from './LoggingSettings';
import ProxySettings from './ProxySettings';
import SearchSettings from './SearchSettings';
import SecuritySettings from './SecuritySettings';
import UpdateSettings from './UpdateSettings';

const requiresRestartKeys = [
  'bindAddress',
  'port',
  'urlBase',
  'allowedHosts',
  'trustedNetworks',
  'instanceName',
  'enableSsl',
  'sslPort',
  'sslCertHash',
  'sslKeyPath',
  'sslCertPassword',
];

interface GeneralSettingsProps {
  advancedSettings: boolean;
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  isSaving: boolean;
  saveError?: Error | null;
  settings: AnyObject;
  isResettingApiKey: boolean;
  hasSettings: boolean;
  isWindows: boolean;
  isWindowsService: boolean;
  mode: string;
  packageUpdateMechanism: string;
  onInputChange(change: InputChanged): void;
  onConfirmResetApiKey: AnyFunction;
  onConfirmRestart(): void;
  onSavePress(): void;
}

interface GeneralSettingsState {
  isRestartRequiredModalOpen: boolean;
}

class GeneralSettings extends Component<
  GeneralSettingsProps,
  GeneralSettingsState
> {
  //
  // Lifecycle

  constructor(props: GeneralSettingsProps, context: unknown) {
    super(props, context);

    this.state = {
      isRestartRequiredModalOpen: false,
    };
  }

  componentDidUpdate(prevProps: GeneralSettingsProps) {
    const { settings, isSaving, saveError, isResettingApiKey } = this.props;

    if (!isResettingApiKey && prevProps.isResettingApiKey) {
      this.setState({ isRestartRequiredModalOpen: true });
      return;
    }

    if (isSaving || saveError || !prevProps.isSaving) {
      return;
    }

    const prevSettings = prevProps.settings;

    const pendingRestart = _.some(requiresRestartKeys, (key) => {
      const setting = settings[key];
      const prevSetting = prevSettings[key];

      if (!setting || !prevSetting) {
        return false;
      }

      const previousValue = prevSetting.previousValue;
      const value = setting.value;

      return previousValue != null && previousValue !== value;
    });

    this.setState({ isRestartRequiredModalOpen: pendingRestart });
  }

  //
  // Listeners

  onConfirmRestart = () => {
    this.setState({ isRestartRequiredModalOpen: false });
    this.props.onConfirmRestart();
  };

  onCloseRestartRequiredModalOpen = () => {
    this.setState({ isRestartRequiredModalOpen: false });
  };

  //
  // Render

  render() {
    const {
      advancedSettings,
      isFetching,
      isPopulated,
      error,
      settings,
      hasSettings,
      isResettingApiKey,
      isWindows,
      isWindowsService,
      mode,
      packageUpdateMechanism,
      onInputChange,
      onConfirmResetApiKey,
      ...otherProps
    } = this.props;

    return (
      <PageContent title={translate('GeneralSettings')}>
        <SettingsToolbarConnector {...otherProps} />

        <PageContentBody>
          {isFetching && !isPopulated && <LoadingIndicator />}

          {!isFetching && error && (
            <Alert kind={kinds.DANGER}>
              {translate('GeneralSettingsLoadError')}
            </Alert>
          )}

          {hasSettings && isPopulated && !error && (
            <Form id="generalSettings" {...otherProps}>
              <HostSettings
                advancedSettings={advancedSettings}
                settings={settings}
                isWindows={isWindows}
                mode={mode}
                onInputChange={onInputChange}
              />

              <SecuritySettings
                settings={settings}
                isResettingApiKey={isResettingApiKey}
                onInputChange={onInputChange}
                onConfirmResetApiKey={onConfirmResetApiKey}
              />

              <ProxySettings
                settings={settings}
                onInputChange={onInputChange}
              />

              <LoggingSettings
                advancedSettings={advancedSettings}
                settings={settings}
                onInputChange={onInputChange}
              />

              <AnalyticSettings
                settings={settings}
                onInputChange={onInputChange}
              />

              <UpdateSettings
                advancedSettings={advancedSettings}
                settings={settings}
                isWindows={isWindows}
                packageUpdateMechanism={packageUpdateMechanism}
                onInputChange={onInputChange}
              />

              <BackupSettings
                advancedSettings={advancedSettings}
                settings={settings}
                onInputChange={onInputChange}
              />

              <SearchSettings
                settings={settings}
                onInputChange={onInputChange}
              />
            </Form>
          )}
        </PageContentBody>

        <ConfirmModal
          isOpen={this.state.isRestartRequiredModalOpen}
          kind={kinds.DANGER}
          title={translate('RestartWhisparr')}
          message={`${translate('RestartRequiredToApplyChanges')} ${
            isWindowsService ? translate('RestartRequiredWindowsService') : ''
          }`}
          cancelLabel={translate('RestartLater')}
          confirmLabel={translate('RestartNow')}
          onConfirm={this.onConfirmRestart}
          onCancel={this.onCloseRestartRequiredModalOpen}
        />
      </PageContent>
    );
  }
}

export default GeneralSettings;
