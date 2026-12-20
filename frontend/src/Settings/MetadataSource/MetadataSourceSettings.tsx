import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import Form from 'Components/Form/Form';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import PageContent from 'Components/Page/PageContent';
import PageContentBody from 'Components/Page/PageContentBody';
import { kinds } from 'Helpers/Props';
import SettingsToolbarConnector from 'Settings/SettingsToolbarConnector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import Tpdb from './Tpdb';

interface MetadataSourceSettingsProps {
  isFetching: boolean;
  error?: Error | null;
  settings: AnyObject;
  hasSettings: boolean;
  onInputChange(change: InputChanged): void;
  onClearTpdbApiKeyPress(): void;
  onSavePress(): void;
}

class MetadataSourceSettings extends Component<MetadataSourceSettingsProps> {
  //
  // Render

  render() {
    const {
      isFetching,
      error,
      settings,
      hasSettings,
      onInputChange,
      onClearTpdbApiKeyPress,
      onSavePress,
      ...otherProps
    } = this.props;

    return (
      <PageContent title={translate('MetadataSourceSettings')}>
        <SettingsToolbarConnector
          {...otherProps}
          showSave={true}
          onSavePress={onSavePress}
        />

        <PageContentBody>
          {isFetching ? <LoadingIndicator /> : null}

          {!isFetching && error ? (
            <Alert kind={kinds.DANGER}>
              {translate('MetadataSourceSettingsLoadError')}
            </Alert>
          ) : null}

          {hasSettings && !isFetching && !error ? (
            <Form id="metadataSourceSettings" {...otherProps}>
              <Tpdb
                settings={settings}
                onInputChange={onInputChange}
                onClearTpdbApiKeyPress={onClearTpdbApiKeyPress}
              />
            </Form>
          ) : (
            <Tpdb />
          )}
        </PageContentBody>
      </PageContent>
    );
  }
}

export default MetadataSourceSettings;
