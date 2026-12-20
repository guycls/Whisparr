import React from 'react';
import Modal from 'Components/Modal/Modal';
import AddDownloadClientModalContentConnector from './AddDownloadClientModalContentConnector';

interface AddDownloadClientModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function AddDownloadClientModal({
  isOpen,
  onModalClose,
  ...otherProps
}: AddDownloadClientModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <AddDownloadClientModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default AddDownloadClientModal;
