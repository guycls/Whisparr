import React, { Component } from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import ImportCustomFormatModalContentConnector from './ImportCustomFormatModalContentConnector';

interface ImportCustomFormatModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

interface ImportCustomFormatModalState {
  height: number | 'auto';
}

class ImportCustomFormatModal extends Component<
  ImportCustomFormatModalProps,
  ImportCustomFormatModalState
> {
  //
  // Lifecycle

  constructor(props: ImportCustomFormatModalProps, context: unknown) {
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
        <ImportCustomFormatModalContentConnector
          {...otherProps}
          onContentHeightChange={this.onContentHeightChange}
          onModalClose={onModalClose}
        />
      </Modal>
    );
  }
}

export default ImportCustomFormatModal;
