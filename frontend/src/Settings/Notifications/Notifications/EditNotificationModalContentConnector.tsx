import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import { fetchRootFolders } from 'Store/Actions/rootFolderActions';
import {
  saveNotification,
  setNotificationFieldValue,
  setNotificationValue,
  testNotification,
} from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditNotificationModalContent from './EditNotificationModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createProviderSettingsSelector('notifications'),
    (advancedSettings, notification) => {
      return {
        advancedSettings,
        ...notification,
      };
    }
  );
}

const mapDispatchToProps = {
  setNotificationValue,
  setNotificationFieldValue,
  saveNotification,
  testNotification,
  fetchRootFolders,
};

interface EditNotificationModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditNotificationModalContent>,
    'onSavePress' | 'onTestPress' | 'onInputChange' | 'onFieldChange'
  > {
  id?: number;
  isFetching: boolean;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  setNotificationValue(payload: { name: string; value: unknown }): void;
  setNotificationFieldValue(payload: { name: string; value: unknown }): void;
  saveNotification(payload: { id?: number }): void;
  testNotification(payload: { id?: number }): void;
  fetchRootFolders(): void;
  onModalClose(): void;
}

class EditNotificationModalContentConnector extends Component<EditNotificationModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchRootFolders();
  }

  componentDidUpdate(prevProps: EditNotificationModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setNotificationValue({ name, value });
  };

  onFieldChange = ({ name, value }: InputChanged) => {
    this.props.setNotificationFieldValue({ name, value });
  };

  onSavePress = () => {
    this.props.saveNotification({ id: this.props.id });
  };

  onTestPress = () => {
    this.props.testNotification({ id: this.props.id });
  };

  //
  // Render

  render() {
    return (
      <EditNotificationModalContent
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
)(EditNotificationModalContentConnector);
