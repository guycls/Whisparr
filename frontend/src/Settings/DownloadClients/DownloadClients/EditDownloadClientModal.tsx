import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import EditDownloadClientModalContentConnector from './EditDownloadClientModalContentConnector';

interface EditDownloadClientModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function EditDownloadClientModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditDownloadClientModalProps) {
  return (
    <Modal size={sizes.MEDIUM} isOpen={isOpen} onModalClose={onModalClose}>
      <EditDownloadClientModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditDownloadClientModal;
