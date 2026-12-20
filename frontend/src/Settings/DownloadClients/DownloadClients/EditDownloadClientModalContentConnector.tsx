import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  saveDownloadClient,
  setDownloadClientFieldValue,
  setDownloadClientValue,
  testDownloadClient,
} from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditDownloadClientModalContent from './EditDownloadClientModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createProviderSettingsSelector('downloadClients'),
    (advancedSettings, downloadClient) => {
      return {
        advancedSettings,
        ...downloadClient,
      };
    }
  );
}

const mapDispatchToProps = {
  setDownloadClientValue,
  setDownloadClientFieldValue,
  saveDownloadClient,
  testDownloadClient,
};

interface EditDownloadClientModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditDownloadClientModalContent>,
    'onSavePress' | 'onTestPress' | 'onInputChange' | 'onFieldChange'
  > {
  id?: number;
  isFetching: boolean;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  setDownloadClientValue(payload: { name: string; value: unknown }): void;
  setDownloadClientFieldValue(payload: { name: string; value: unknown }): void;
  saveDownloadClient(payload: { id?: number }): void;
  testDownloadClient(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditDownloadClientModalContentConnector extends Component<EditDownloadClientModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: EditDownloadClientModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setDownloadClientValue({ name, value });
  };

  onFieldChange = ({ name, value }: InputChanged) => {
    this.props.setDownloadClientFieldValue({ name, value });
  };

  onSavePress = () => {
    this.props.saveDownloadClient({ id: this.props.id });
  };

  onTestPress = () => {
    this.props.testDownloadClient({ id: this.props.id });
  };

  //
  // Render

  render() {
    return (
      <EditDownloadClientModalContent
        {...this.props}
        onSavePress={this.onSavePress}
        onTestPress={this.onTestPress}
        onInputChange={this.onInputChange}
        onFieldChange={this.onFieldChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditDownloadClientModalContentConnector);
