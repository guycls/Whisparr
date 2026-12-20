import React from 'react';
import Modal from 'Components/Modal/Modal';
import AddSpecificationModalContentConnector from './AddSpecificationModalContentConnector';

interface AddSpecificationModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function AddSpecificationModal({
  isOpen,
  onModalClose,
  ...otherProps
}: AddSpecificationModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <AddSpecificationModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default AddSpecificationModal;
