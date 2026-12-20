import React from 'react';
import Modal from 'Components/Modal/Modal';
import AddNotificationModalContentConnector from './AddNotificationModalContentConnector';

interface AddNotificationModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function AddNotificationModal({
  isOpen,
  onModalClose,
  ...otherProps
}: AddNotificationModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <AddNotificationModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default AddNotificationModal;
