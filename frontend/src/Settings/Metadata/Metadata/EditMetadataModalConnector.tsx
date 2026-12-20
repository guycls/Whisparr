import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import EditMetadataModal from './EditMetadataModal';

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  const section = 'settings.metadata';

  return {
    dispatchClearPendingChanges() {
      dispatch(clearPendingChanges({ section }));
    },
  };
}

interface EditMetadataModalConnectorProps
  extends Omit<PropsOf<typeof EditMetadataModal>, 'onModalClose'> {
  onModalClose(): void;
  dispatchClearPendingChanges(payload: { section: string }): void;
}

class EditMetadataModalConnector extends Component<EditMetadataModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.dispatchClearPendingChanges({ section: 'metadata' });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <EditMetadataModal {...this.props} onModalClose={this.onModalClose} />
    );
  }
}

export default connect(
  null,
  createMapDispatchToProps
)(EditMetadataModalConnector);
