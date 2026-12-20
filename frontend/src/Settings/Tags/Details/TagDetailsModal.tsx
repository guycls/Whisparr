import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import { PropsOf } from 'typings/props';
import TagDetailsModalContentConnector from './TagDetailsModalContentConnector';

interface TagDetailsModalProps
  extends Omit<
    PropsOf<typeof TagDetailsModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function TagDetailsModal(props: TagDetailsModalProps) {
  const { isOpen, onModalClose, ...otherProps } = props;

  return (
    <Modal size={sizes.SMALL} isOpen={isOpen} onModalClose={onModalClose}>
      <TagDetailsModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default TagDetailsModal;
