import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearOrganizePreview } from 'Store/Actions/organizePreviewActions';
import { PropsOf } from 'typings/props';
import OrganizePreviewModal from './OrganizePreviewModal';

const mapDispatchToProps = {
  clearOrganizePreview,
};

interface OrganizePreviewModalConnectorProps
  extends Omit<PropsOf<typeof OrganizePreviewModal>, 'onModalClose'> {
  clearOrganizePreview(): void;
  onModalClose(): void;
}

class OrganizePreviewModalConnector extends Component<OrganizePreviewModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.clearOrganizePreview();
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <OrganizePreviewModal {...this.props} onModalClose={this.onModalClose} />
    );
  }
}

export default connect(
  undefined,
  mapDispatchToProps
)(OrganizePreviewModalConnector);
