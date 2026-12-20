import React, { Component } from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import EditCustomFormatModalContentConnector from './EditCustomFormatModalContentConnector';

interface EditCustomFormatModalProps {
  id?: number;
  tagsFromId?: number;
  onDeleteCustomFormatPress?(): void;
  isOpen: boolean;
  onModalClose(): void;
}

interface EditCustomFormatModalState {
  height: number | 'auto';
}

class EditCustomFormatModal extends Component<
  EditCustomFormatModalProps,
  EditCustomFormatModalState
> {
  //
  // Lifecycle

  constructor(props: EditCustomFormatModalProps, context: unknown) {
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
        size={sizes.LARGE}
        onModalClose={onModalClose}
      >
        <EditCustomFormatModalContentConnector
          {...otherProps}
          onContentHeightChange={this.onContentHeightChange}
          onModalClose={onModalClose}
        />
      </Modal>
    );
  }
}

export default EditCustomFormatModal;
