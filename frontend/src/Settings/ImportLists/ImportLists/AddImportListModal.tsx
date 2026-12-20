import React from 'react';
import Modal from 'Components/Modal/Modal';
import AddImportListModalContentConnector from './AddImportListModalContentConnector';

interface AddImportListModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function AddImportListModal({
  isOpen,
  onModalClose,
  ...otherProps
}: AddImportListModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <AddImportListModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default AddImportListModal;
