import React, { Component } from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import EditQualityProfileModalContentConnector from './EditQualityProfileModalContentConnector';

interface EditQualityProfileModalProps {
  id?: number;
  onDeleteQualityProfilePress?(): void;
  isOpen: boolean;
  onModalClose(): void;
}

interface EditQualityProfileModalState {
  height: number | 'auto';
}

class EditQualityProfileModal extends Component<
  EditQualityProfileModalProps,
  EditQualityProfileModalState
> {
  //
  // Lifecycle

  constructor(props: EditQualityProfileModalProps, context: unknown) {
    super(props, context);

    this.state = {
      height: 'auto',
    };
  }

  //
  // Listeners

  onContentHeightChange = (height: number) => {
    if (this.state.height === 'auto' || height > this.state.height) {
      this.setState({ height });
    }
  };

  //
  // Render

  render() {
    const { isOpen, onModalClose, ...otherProps } = this.props;

    return (
      <Modal
        style={{ height: `${this.state.height}px` }}
        isOpen={isOpen}
        size={sizes.EXTRA_LARGE}
        onModalClose={onModalClose}
      >
        <EditQualityProfileModalContentConnector
          {...otherProps}
          onContentHeightChange={this.onContentHeightChange}
          onModalClose={onModalClose}
        />
      </Modal>
    );
  }
}

export default EditQualityProfileModal;
