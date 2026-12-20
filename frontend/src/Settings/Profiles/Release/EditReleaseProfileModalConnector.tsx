import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { PropsOf } from 'typings/props';
import EditReleaseProfileModal from './EditReleaseProfileModal';

const mapDispatchToProps = {
  clearPendingChanges,
};

interface EditReleaseProfileModalConnectorProps
  extends Omit<PropsOf<typeof EditReleaseProfileModal>, 'onModalClose'> {
  onModalClose(): void;
  clearPendingChanges(payload: { section: string }): void;
}

class EditReleaseProfileModalConnector extends Component<EditReleaseProfileModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.clearPendingChanges({ section: 'settings.releaseProfiles' });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <EditReleaseProfileModal
        {...this.props}
        onModalClose={this.onModalClose}
      />
    );
  }
}

export default connect(
  null,
  mapDispatchToProps
)(EditReleaseProfileModalConnector);
