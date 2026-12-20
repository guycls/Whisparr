import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { PropsOf } from 'typings/props';
import EditCustomFormatModal from './EditCustomFormatModal';

function mapStateToProps() {
  return {};
}

const mapDispatchToProps = {
  clearPendingChanges,
};

interface EditCustomFormatModalConnectorProps
  extends Omit<PropsOf<typeof EditCustomFormatModal>, 'onModalClose'> {
  onModalClose(): void;
  clearPendingChanges(payload: { section: string }): void;
}

class EditCustomFormatModalConnector extends Component<EditCustomFormatModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.clearPendingChanges({ section: 'settings.customFormats' });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <EditCustomFormatModal {...this.props} onModalClose={this.onModalClose} />
    );
  }
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(EditCustomFormatModalConnector);
