import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  saveIndexer,
  setIndexerFieldValue,
  setIndexerValue,
  testIndexer,
  toggleAdvancedSettings,
} from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditIndexerModalContent from './EditIndexerModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createProviderSettingsSelector('indexers'),
    (advancedSettings, indexer) => {
      return {
        advancedSettings,
        ...indexer,
      };
    }
  );
}

const mapDispatchToProps = {
  setIndexerValue,
  setIndexerFieldValue,
  saveIndexer,
  testIndexer,
  toggleAdvancedSettings,
};

interface EditIndexerModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditIndexerModalContent>,
    | 'onSavePress'
    | 'onTestPress'
    | 'onAdvancedSettingsPress'
    | 'onInputChange'
    | 'onFieldChange'
  > {
  id?: number;
  isFetching: boolean;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  setIndexerValue(payload: { name: string; value: unknown }): void;
  setIndexerFieldValue(payload: { name: string; value: unknown }): void;
  toggleAdvancedSettings(): void;
  saveIndexer(payload: { id?: number }): void;
  testIndexer(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditIndexerModalContentConnector extends Component<EditIndexerModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: EditIndexerModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setIndexerValue({ name, value });
  };

  onFieldChange = ({ name, value }: InputChanged) => {
    this.props.setIndexerFieldValue({ name, value });
  };

  onSavePress = () => {
    this.props.saveIndexer({ id: this.props.id });
  };

  onTestPress = () => {
    this.props.testIndexer({ id: this.props.id });
  };

  onAdvancedSettingsPress = () => {
    this.props.toggleAdvancedSettings();
  };

  //
  // Render

  render() {
    return (
      <EditIndexerModalContent
        {...this.props}
        onSavePress={this.onSavePress}
        onTestPress={this.onTestPress}
        onAdvancedSettingsPress={this.onAdvancedSettingsPress}
        onInputChange={this.onInputChange}
        onFieldChange={this.onFieldChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditIndexerModalContentConnector);
