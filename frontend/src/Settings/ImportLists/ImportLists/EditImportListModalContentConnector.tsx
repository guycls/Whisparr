import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  saveImportList,
  setImportListFieldValue,
  setImportListValue,
  testImportList,
} from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditImportListModalContent from './EditImportListModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createProviderSettingsSelector('importLists'),
    (advancedSettings, importList) => {
      return {
        advancedSettings,
        ...importList,
      };
    }
  );
}

const mapDispatchToProps = {
  setImportListValue,
  setImportListFieldValue,
  saveImportList,
  testImportList,
};

interface EditImportListModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditImportListModalContent>,
    'onSavePress' | 'onTestPress' | 'onInputChange' | 'onFieldChange'
  > {
  id?: number;
  isFetching: boolean;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  setImportListValue(payload: { name: string; value: unknown }): void;
  setImportListFieldValue(payload: { name: string; value: unknown }): void;
  saveImportList(payload: { id?: number }): void;
  testImportList(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditImportListModalContentConnector extends Component<EditImportListModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: EditImportListModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setImportListValue({ name, value });
  };

  onFieldChange = ({ name, value }: InputChanged) => {
    this.props.setImportListFieldValue({ name, value });
  };

  onSavePress = () => {
    this.props.saveImportList({ id: this.props.id });
  };

  onTestPress = () => {
    this.props.testImportList({ id: this.props.id });
  };

  //
  // Render

  render() {
    return (
      <EditImportListModalContent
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
)(EditImportListModalContentConnector);
