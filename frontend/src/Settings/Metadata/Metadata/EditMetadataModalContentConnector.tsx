import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  saveMetadata,
  setMetadataFieldValue,
  setMetadataValue,
} from 'Store/Actions/settingsActions';
import selectSettings from 'Store/Selectors/selectSettings';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditMetadataModalContent from './EditMetadataModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    (_state: AppState, { id }: { id: number }) => id,
    (state: AppState) => state.settings.metadata,
    (advancedSettings, id: number, metadata) => {
      const { isSaving, saveError, pendingChanges, items } = metadata;

      const settings = selectSettings(
        _.find(items, { id }),
        pendingChanges,
        saveError
      );

      return {
        advancedSettings,
        id,
        isSaving,
        saveError,
        item: settings.settings,
        ...settings,
      };
    }
  );
}

const mapDispatchToProps = {
  setMetadataValue,
  setMetadataFieldValue,
  saveMetadata,
};

interface EditMetadataModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditMetadataModalContent>,
    'onSavePress' | 'onInputChange' | 'onFieldChange'
  > {
  id?: number;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  setMetadataValue(payload: { name: string; value: unknown }): void;
  setMetadataFieldValue(payload: { name: string; value: unknown }): void;
  saveMetadata(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditMetadataModalContentConnector extends Component<EditMetadataModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: EditMetadataModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setMetadataValue({ name, value });
  };

  onFieldChange = ({ name, value }: InputChanged) => {
    this.props.setMetadataFieldValue({ name, value });
  };

  onSavePress = () => {
    this.props.saveMetadata({ id: this.props.id });
  };

  //
  // Render

  render() {
    return (
      <EditMetadataModalContent
        {...this.props}
        onSavePress={this.onSavePress}
        onInputChange={this.onInputChange}
        onFieldChange={this.onFieldChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditMetadataModalContentConnector);
