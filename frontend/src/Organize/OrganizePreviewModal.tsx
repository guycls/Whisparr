import React from 'react';
import Modal from 'Components/Modal/Modal';
import { PropsOf } from 'typings/props';
import OrganizePreviewModalContentConnector from './OrganizePreviewModalContentConnector';

interface OrganizePreviewModalProps
  extends Omit<
    PropsOf<typeof OrganizePreviewModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function OrganizePreviewModal(props: OrganizePreviewModalProps) {
  const { isOpen, onModalClose, ...otherProps } = props;

  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      {isOpen && (
        <OrganizePreviewModalContentConnector
          {...otherProps}
          onModalClose={onModalClose}
        />
      )}
    </Modal>
  );
}

export default OrganizePreviewModal;
