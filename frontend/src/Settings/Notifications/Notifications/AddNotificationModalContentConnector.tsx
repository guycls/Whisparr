import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchNotificationSchema,
  selectNotificationSchema,
} from 'Store/Actions/settingsActions';
import { PropsOf } from 'typings/props';
import AddNotificationModalContent from './AddNotificationModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.notifications,
    (notifications) => {
      const { isSchemaFetching, isSchemaPopulated, schemaError, schema } =
        notifications;

      return {
        isSchemaFetching,
        isSchemaPopulated,
        schemaError,
        schema,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchNotificationSchema,
  selectNotificationSchema,
};

interface AddNotificationModalContentConnectorProps
  extends Omit<
    PropsOf<typeof AddNotificationModalContent>,
    'onNotificationSelect'
  > {
  fetchNotificationSchema(): void;
  selectNotificationSchema(payload: {
    implementation: string;
    presetName: string;
  }): void;
  onModalClose(options?: { notificationSelected: boolean }): void;
}

class AddNotificationModalContentConnector extends Component<AddNotificationModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchNotificationSchema();
  }

  //
  // Listeners

  onNotificationSelect = ({
    implementation,
    name,
  }: {
    implementation: string;
    name: string;
  }) => {
    this.props.selectNotificationSchema({ implementation, presetName: name });
    this.props.onModalClose({ notificationSelected: true });
  };

  //
  // Render

  render() {
    return (
      <AddNotificationModalContent
        {...this.props}
        onNotificationSelect={this.onNotificationSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(AddNotificationModalContentConnector);
