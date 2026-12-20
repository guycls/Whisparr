import React from 'react';
import Modal from 'Components/Modal/Modal';
import { AnyObject } from 'typings/dynamic';
import AddSpecificationModalContent from './AddSpecificationModalContent';

interface AddSpecificationModalProps {
  isOpen: boolean;
  onModalClose(options?: AnyObject): void;
}

function AddSpecificationModal({
  isOpen,
  onModalClose,
  ...otherProps
}: AddSpecificationModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <AddSpecificationModalContent
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default AddSpecificationModal;
