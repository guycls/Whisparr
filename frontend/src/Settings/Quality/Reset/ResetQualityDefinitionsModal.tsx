import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import ResetQualityDefinitionsModalContentConnector from './ResetQualityDefinitionsModalContentConnector';

interface ResetQualityDefinitionsModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function ResetQualityDefinitionsModal(
  props: ResetQualityDefinitionsModalProps
) {
  const { isOpen, onModalClose, ...otherProps } = props;

  return (
    <Modal isOpen={isOpen} size={sizes.MEDIUM} onModalClose={onModalClose}>
      <ResetQualityDefinitionsModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default ResetQualityDefinitionsModal;
