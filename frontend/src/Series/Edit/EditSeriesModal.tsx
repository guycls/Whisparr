import React from 'react';
import Modal from 'Components/Modal/Modal';
import EditSeriesModalContentConnector from './EditSeriesModalContentConnector';

interface EditSeriesModalProps {
  seriesId: number;
  onDeleteSeriesPress(): void;
  isOpen: boolean;
  onModalClose(): void;
}

function EditSeriesModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditSeriesModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <EditSeriesModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditSeriesModal;
