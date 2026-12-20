import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { PropsOf } from 'typings/props';
import EditRemotePathMappingModal from './EditRemotePathMappingModal';

function mapStateToProps() {
  return {};
}

const mapDispatchToProps = {
  clearPendingChanges,
};

interface EditRemotePathMappingModalConnectorProps
  extends Omit<PropsOf<typeof EditRemotePathMappingModal>, 'onModalClose'> {
  onModalClose(): void;
  clearPendingChanges(payload: { section: string }): void;
}

class EditRemotePathMappingModalConnector extends Component<EditRemotePathMappingModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.clearPendingChanges({ section: 'settings.remotePathMappings' });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <EditRemotePathMappingModal
        {...this.props}
        onModalClose={this.onModalClose}
      />
    );
  }
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(EditRemotePathMappingModalConnector);
