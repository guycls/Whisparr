import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  cancelSaveImportList,
  cancelTestImportList,
} from 'Store/Actions/settingsActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import EditImportListModal from './EditImportListModal';

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  const section = 'settings.importLists';

  return {
    dispatchClearPendingChanges() {
      dispatch(clearPendingChanges({ section }));
    },

    dispatchCancelTestImportList() {
      dispatch(cancelTestImportList({ section }));
    },

    dispatchCancelSaveImportList() {
      dispatch(cancelSaveImportList({ section }));
    },
  };
}

interface EditImportListModalConnectorProps
  extends Omit<PropsOf<typeof EditImportListModal>, 'onModalClose'> {
  onModalClose(): void;
  dispatchClearPendingChanges(): void;
  dispatchCancelTestImportList(): void;
  dispatchCancelSaveImportList(): void;
}

class EditImportListModalConnector extends Component<EditImportListModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.dispatchClearPendingChanges();
    this.props.dispatchCancelTestImportList();
    this.props.dispatchCancelSaveImportList();
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    const {
      dispatchClearPendingChanges,
      dispatchCancelTestImportList,
      dispatchCancelSaveImportList,
      ...otherProps
    } = this.props;

    return (
      <EditImportListModal {...otherProps} onModalClose={this.onModalClose} />
    );
  }
}

export default connect(
  null,
  createMapDispatchToProps
)(EditImportListModalConnector);
