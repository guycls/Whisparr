import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  cancelSaveNotification,
  cancelTestNotification,
} from 'Store/Actions/settingsActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import EditNotificationModal from './EditNotificationModal';

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  const section = 'settings.notifications';

  return {
    dispatchClearPendingChanges() {
      dispatch(clearPendingChanges({ section }));
    },

    dispatchCancelTestNotification() {
      dispatch(cancelTestNotification({ section }));
    },

    dispatchCancelSaveNotification() {
      dispatch(cancelSaveNotification({ section }));
    },
  };
}

interface EditNotificationModalConnectorProps
  extends Omit<PropsOf<typeof EditNotificationModal>, 'onModalClose'> {
  onModalClose(): void;
  dispatchClearPendingChanges(): void;
  dispatchCancelTestNotification(): void;
  dispatchCancelSaveNotification(): void;
}

class EditNotificationModalConnector extends Component<EditNotificationModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.dispatchClearPendingChanges();
    this.props.dispatchCancelTestNotification();
    this.props.dispatchCancelSaveNotification();
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    const {
      dispatchClearPendingChanges,
      dispatchCancelTestNotification,
      dispatchCancelSaveNotification,
      ...otherProps
    } = this.props;

    return (
      <EditNotificationModal {...otherProps} onModalClose={this.onModalClose} />
    );
  }
}

export default connect(
  null,
  createMapDispatchToProps
)(EditNotificationModalConnector);
