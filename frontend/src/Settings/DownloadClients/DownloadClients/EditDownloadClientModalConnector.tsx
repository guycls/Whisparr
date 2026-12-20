import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  cancelSaveDownloadClient,
  cancelTestDownloadClient,
} from 'Store/Actions/settingsActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import EditDownloadClientModal from './EditDownloadClientModal';

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  const section = 'settings.downloadClients';

  return {
    dispatchClearPendingChanges() {
      dispatch(clearPendingChanges({ section }));
    },

    dispatchCancelTestDownloadClient() {
      dispatch(cancelTestDownloadClient({ section }));
    },

    dispatchCancelSaveDownloadClient() {
      dispatch(cancelSaveDownloadClient({ section }));
    },
  };
}

interface EditDownloadClientModalConnectorProps
  extends Omit<PropsOf<typeof EditDownloadClientModal>, 'onModalClose'> {
  onModalClose(): void;
  dispatchClearPendingChanges(): void;
  dispatchCancelTestDownloadClient(): void;
  dispatchCancelSaveDownloadClient(): void;
}

class EditDownloadClientModalConnector extends Component<EditDownloadClientModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.dispatchClearPendingChanges();
    this.props.dispatchCancelTestDownloadClient();
    this.props.dispatchCancelSaveDownloadClient();
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    const {
      dispatchClearPendingChanges,
      dispatchCancelTestDownloadClient,
      dispatchCancelSaveDownloadClient,
      ...otherProps
    } = this.props;

    return (
      <EditDownloadClientModal
        {...otherProps}
        onModalClose={this.onModalClose}
      />
    );
  }
}

export default connect(
  null,
  createMapDispatchToProps
)(EditDownloadClientModalConnector);
