import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import EditSpecificationModal from './EditSpecificationModal';

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  const section = 'settings.customFormatSpecifications';

  return {
    dispatchClearPendingChanges() {
      dispatch(clearPendingChanges({ section }));
    },
  };
}

interface EditSpecificationModalConnectorProps
  extends Omit<PropsOf<typeof EditSpecificationModal>, 'onModalClose'> {
  onModalClose(): void;
  dispatchClearPendingChanges(): void;
}

class EditSpecificationModalConnector extends Component<EditSpecificationModalConnectorProps> {
  //
  // Listeners

  onModalClose = () => {
    this.props.dispatchClearPendingChanges();
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    const { dispatchClearPendingChanges, ...otherProps } = this.props;

    return (
      <EditSpecificationModal
        {...otherProps}
        onModalClose={this.onModalClose}
      />
    );
  }
}

export default connect(
  null,
  createMapDispatchToProps
)(EditSpecificationModalConnector);
