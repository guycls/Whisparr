import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { PropsOf } from 'typings/props';
import EditDelayProfileModal from './EditDelayProfileModal';

function mapStateToProps() {
  return {};
}

const mapDispatchToProps = {
  clearPendingChanges,
};

interface EditDelayProfileModalConnectorProps
  extends Omit<PropsOf<typeof EditDelayProfileModal>, 'onModalClose'> {
  onModalClose(): void;
  clearPendingChanges(payload: { section: string }): void;
}

class EditDelayProfileModalConnector extends Component<EditDelayProfileModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.clearPendingChanges({ section: 'settings.delayProfiles' });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <EditDelayProfileModal {...this.props} onModalClose={this.onModalClose} />
    );
  }
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(EditDelayProfileModalConnector);
