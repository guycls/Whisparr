import React, { ReactNode, SyntheticEvent, useEffect } from 'react';
import keyboardShortcuts, {
  KeyboardShortcutsProps,
} from 'Components/keyboardShortcuts';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import Modal from 'Components/Modal/Modal';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds, sizes } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import { Size } from 'Helpers/Props/sizes';

interface ConfirmModalProps extends KeyboardShortcutsProps {
  className?: string;
  isOpen: boolean;
  kind: Kind;
  size: Size;
  title: string;
  message: string | ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  hideCancelButton?: boolean;
  isSpinning: boolean;
  onConfirm(event?: SyntheticEvent | KeyboardEvent): void;
  onCancel(event?: SyntheticEvent): void;
}

function ConfirmModal(props: ConfirmModalProps) {
  const {
    isOpen,
    kind,
    size,
    title,
    message,
    confirmLabel,
    cancelLabel,
    hideCancelButton,
    isSpinning,
    onConfirm,
    onCancel,
    bindShortcut,
    unbindShortcut,
  } = props;

  useEffect((): void | (() => void) => {
    if (isOpen) {
      bindShortcut('enter', onConfirm);

      return () => unbindShortcut('enter', onConfirm);
    }
  }, [bindShortcut, unbindShortcut, isOpen, onConfirm]);

  return (
    <Modal isOpen={isOpen} size={size} onModalClose={onCancel}>
      <ModalContent onModalClose={onCancel}>
        <ModalHeader>{title}</ModalHeader>

        <ModalBody>{message}</ModalBody>

        <ModalFooter>
          {!hideCancelButton && (
            <Button kind={kinds.DEFAULT} onPress={onCancel}>
              {cancelLabel}
            </Button>
          )}

          <SpinnerButton
            autoFocus={true}
            kind={kind}
            isSpinning={isSpinning}
            onPress={onConfirm}
          >
            {confirmLabel}
          </SpinnerButton>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

ConfirmModal.defaultProps = {
  kind: kinds.PRIMARY,
  size: sizes.MEDIUM,
  confirmLabel: 'OK',
  cancelLabel: 'Cancel',
  isSpinning: false,
};

export default keyboardShortcuts(ConfirmModal);
