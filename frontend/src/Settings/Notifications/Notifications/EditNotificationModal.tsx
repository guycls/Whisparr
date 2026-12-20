import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import EditNotificationModalContentConnector from './EditNotificationModalContentConnector';

interface EditNotificationModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function EditNotificationModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditNotificationModalProps) {
  return (
    <Modal size={sizes.MEDIUM} isOpen={isOpen} onModalClose={onModalClose}>
      <EditNotificationModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditNotificationModal;
