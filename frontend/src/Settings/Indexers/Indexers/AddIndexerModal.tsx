import React from 'react';
import Modal from 'Components/Modal/Modal';
import AddIndexerModalContentConnector from './AddIndexerModalContentConnector';

interface AddIndexerModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function AddIndexerModal({
  isOpen,
  onModalClose,
  ...otherProps
}: AddIndexerModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <AddIndexerModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default AddIndexerModal;
