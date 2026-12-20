import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import EditSpecificationModalContentConnector from './EditSpecificationModalContentConnector';

interface EditSpecificationModalProps {
  id?: number;
  onDeleteSpecificationPress?(): void;
  isOpen: boolean;
  onModalClose(): void;
}

function EditSpecificationModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditSpecificationModalProps) {
  return (
    <Modal size={sizes.MEDIUM} isOpen={isOpen} onModalClose={onModalClose}>
      <EditSpecificationModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditSpecificationModal;
