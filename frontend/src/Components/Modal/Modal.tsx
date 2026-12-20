import Dialog from '@mui/material/Dialog';
import React, {
  Component,
  CSSProperties,
  ReactNode,
  SyntheticEvent,
} from 'react';
import ErrorBoundary from 'Components/Error/ErrorBoundary';
import { sizes } from 'Helpers/Props';
import { sizeToDialogMaxWidth } from 'Helpers/Props/muiKind';
import { Size } from 'Helpers/Props/sizes';
import ModalError from './ModalError';

interface ModalProps {
  className?: string;
  style?: CSSProperties;
  backdropClassName?: string;
  size: Size;
  children?: ReactNode;
  isOpen: boolean;
  closeOnBackgroundClick: boolean;
  onModalClose(): void;
}

class Modal extends Component<ModalProps> {
  static defaultProps = {
    size: sizes.LARGE,
    closeOnBackgroundClick: true,
  };

  //
  // Listeners

  onClose = (_event: SyntheticEvent, reason: string) => {
    if (reason === 'backdropClick' && !this.props.closeOnBackgroundClick) {
      return;
    }

    this.props.onModalClose();
  };

  //
  // Render

  render() {
    const { className, style, size, children, isOpen, onModalClose } =
      this.props;

    return (
      <Dialog
        open={!!isOpen}
        fullWidth={true}
        maxWidth={sizeToDialogMaxWidth(size)}
        onClose={this.onClose}
        slotProps={{
          paper: {
            className,
            style,
          },
        }}
      >
        <ErrorBoundary errorComponent={ModalError} onModalClose={onModalClose}>
          {children}
        </ErrorBoundary>
      </Dialog>
    );
  }
}

export default Modal;
