import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { fetchRootFolders } from 'Store/Actions/rootFolderActions';
import {
  deleteNotification,
  fetchNotifications,
} from 'Store/Actions/settingsActions';
import createSortedSectionSelector from 'Store/Selectors/createSortedSectionSelector';
import createTagsSelector from 'Store/Selectors/createTagsSelector';
import { PropsOf } from 'typings/props';
import sortByProp from 'Utilities/Array/sortByProp';
import Notifications from './Notifications';

function createMapStateToProps() {
  return createSelector(
    createSortedSectionSelector('settings.notifications', sortByProp('name')),
    createTagsSelector(),
    (notifications, tagList) => {
      return {
        ...notifications,
        tagList,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchNotifications,
  deleteNotification,
  fetchRootFolders,
};

interface NotificationsConnectorProps
  extends Omit<PropsOf<typeof Notifications>, 'onConfirmDeleteNotification'> {
  fetchNotifications(): void;
  deleteNotification(payload: { id: number }): void;
  fetchRootFolders(): void;
}

class NotificationsConnector extends Component<NotificationsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchNotifications();
    this.props.fetchRootFolders();
  }

  //
  // Listeners

  onConfirmDeleteNotification = (id: number) => {
    this.props.deleteNotification({ id });
  };

  //
  // Render

  render() {
    return (
      <Notifications
        {...this.props}
        onConfirmDeleteNotification={this.onConfirmDeleteNotification}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(NotificationsConnector);
