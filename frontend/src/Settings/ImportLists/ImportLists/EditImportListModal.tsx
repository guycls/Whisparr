import React from 'react';
import Modal from 'Components/Modal/Modal';
import EditImportListModalContentConnector from './EditImportListModalContentConnector';

interface EditImportListModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function EditImportListModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditImportListModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <EditImportListModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditImportListModal;
