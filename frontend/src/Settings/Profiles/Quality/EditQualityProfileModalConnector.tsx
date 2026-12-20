import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { PropsOf } from 'typings/props';
import EditQualityProfileModal from './EditQualityProfileModal';

function mapStateToProps() {
  return {};
}

const mapDispatchToProps = {
  clearPendingChanges,
};

interface EditQualityProfileModalConnectorProps
  extends Omit<PropsOf<typeof EditQualityProfileModal>, 'onModalClose'> {
  onModalClose(): void;
  clearPendingChanges(payload: { section: string }): void;
}

class EditQualityProfileModalConnector extends Component<EditQualityProfileModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.clearPendingChanges({ section: 'settings.qualityProfiles' });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <EditQualityProfileModal
        {...this.props}
        onModalClose={this.onModalClose}
      />
    );
  }
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(EditQualityProfileModalConnector);
