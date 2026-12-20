import React, { useEffect } from 'react';
import keyboardShortcuts, {
  KeyboardShortcutsProps,
} from 'Components/keyboardShortcuts';
import Button from 'Components/Link/Button';
import Modal from 'Components/Modal/Modal';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import { AnyFunction } from 'typings/dynamic';
import translate from 'Utilities/String/translate';

interface PendingChangesModalProps extends KeyboardShortcutsProps {
  className?: string;
  isOpen: boolean;
  kind: Kind;
  onConfirm: AnyFunction;
  onCancel: AnyFunction;
}

function PendingChangesModal(props: PendingChangesModalProps) {
  const { isOpen, onConfirm, onCancel, bindShortcut, unbindShortcut } = props;

  useEffect((): void | (() => void) => {
    if (isOpen) {
      bindShortcut('enter', onConfirm);

      return () => unbindShortcut('enter', onConfirm);
    }
  }, [bindShortcut, unbindShortcut, isOpen, onConfirm]);

  return (
    <Modal isOpen={isOpen} onModalClose={onCancel}>
      <ModalContent onModalClose={onCancel}>
        <ModalHeader>{translate('UnsavedChanges')}</ModalHeader>

        <ModalBody>{translate('PendingChangesMessage')}</ModalBody>

        <ModalFooter>
          <Button kind={kinds.DEFAULT} onPress={onCancel}>
            {translate('PendingChangesStayReview')}
          </Button>

          <Button autoFocus={true} kind={kinds.DANGER} onPress={onConfirm}>
            {translate('PendingChangesDiscardChanges')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

PendingChangesModal.defaultProps = {
  kind: kinds.PRIMARY,
};

export default keyboardShortcuts(PendingChangesModal);
