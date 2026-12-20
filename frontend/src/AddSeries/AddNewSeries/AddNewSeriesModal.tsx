import React from 'react';
import Modal from 'Components/Modal/Modal';
import { PropsOf } from 'typings/props';
import AddNewSeriesModalContentConnector from './AddNewSeriesModalContentConnector';

interface AddNewSeriesModalProps
  extends Omit<
    PropsOf<typeof AddNewSeriesModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function AddNewSeriesModal(props: AddNewSeriesModalProps) {
  const { isOpen, onModalClose, ...otherProps } = props;

  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <AddNewSeriesModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default AddNewSeriesModal;
