import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import DeleteSeriesModalContentConnector from './DeleteSeriesModalContentConnector';

interface DeleteSeriesModalProps {
  seriesId: number;
  isOpen: boolean;
  onModalClose(): void;
}

function DeleteSeriesModal(props: DeleteSeriesModalProps) {
  const { isOpen, onModalClose, ...otherProps } = props;

  return (
    <Modal isOpen={isOpen} size={sizes.MEDIUM} onModalClose={onModalClose}>
      <DeleteSeriesModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default DeleteSeriesModal;
