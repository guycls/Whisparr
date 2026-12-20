import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import EditIndexerModalContentConnector from './EditIndexerModalContentConnector';

interface EditIndexerModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function EditIndexerModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditIndexerModalProps) {
  return (
    <Modal size={sizes.MEDIUM} isOpen={isOpen} onModalClose={onModalClose}>
      <EditIndexerModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditIndexerModal;
