import React, { Component, ComponentProps } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import EditSeriesModal from './EditSeriesModal';

const mapDispatchToProps = {
  clearPendingChanges,
};

interface EditSeriesModalConnectorProps
  extends ComponentProps<typeof EditSeriesModal> {
  onModalClose(): void;
  clearPendingChanges(payload: { section: string }): void;
}

class EditSeriesModalConnector extends Component<EditSeriesModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.clearPendingChanges({ section: 'series' });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return <EditSeriesModal {...this.props} onModalClose={this.onModalClose} />;
  }
}

export default connect(undefined, mapDispatchToProps)(EditSeriesModalConnector);
