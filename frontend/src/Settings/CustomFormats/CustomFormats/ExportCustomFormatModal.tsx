import React, { Component } from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import ExportCustomFormatModalContentConnector from './ExportCustomFormatModalContentConnector';

interface ExportCustomFormatModalProps {
  id?: number;
  isOpen: boolean;
  onModalClose(): void;
}

interface ExportCustomFormatModalState {
  height: number | 'auto';
}

class ExportCustomFormatModal extends Component<
  ExportCustomFormatModalProps,
  ExportCustomFormatModalState
> {
  //
  // Lifecycle

  constructor(props: ExportCustomFormatModalProps, context: unknown) {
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
        <ExportCustomFormatModalContentConnector
          {...otherProps}
          onContentHeightChange={this.onContentHeightChange}
          onModalClose={onModalClose}
        />
      </Modal>
    );
  }
}

export default ExportCustomFormatModal;
