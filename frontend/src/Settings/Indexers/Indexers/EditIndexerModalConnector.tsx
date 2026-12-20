import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  cancelSaveIndexer,
  cancelTestIndexer,
} from 'Store/Actions/settingsActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import EditIndexerModal from './EditIndexerModal';

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  const section = 'settings.indexers';

  return {
    dispatchClearPendingChanges() {
      dispatch(clearPendingChanges({ section }));
    },

    dispatchCancelTestIndexer() {
      dispatch(cancelTestIndexer({ section }));
    },

    dispatchCancelSaveIndexer() {
      dispatch(cancelSaveIndexer({ section }));
    },
  };
}

interface EditIndexerModalConnectorProps
  extends Omit<PropsOf<typeof EditIndexerModal>, 'onModalClose'> {
  onModalClose(): void;
  dispatchClearPendingChanges(): void;
  dispatchCancelTestIndexer(): void;
  dispatchCancelSaveIndexer(): void;
}

class EditIndexerModalConnector extends Component<EditIndexerModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.dispatchClearPendingChanges();
    this.props.dispatchCancelTestIndexer();
    this.props.dispatchCancelSaveIndexer();
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    const {
      dispatchClearPendingChanges,
      dispatchCancelTestIndexer,
      dispatchCancelSaveIndexer,
      ...otherProps
    } = this.props;

    return (
      <EditIndexerModal {...otherProps} onModalClose={this.onModalClose} />
    );
  }
}

export default connect(
  null,
  createMapDispatchToProps
)(EditIndexerModalConnector);
