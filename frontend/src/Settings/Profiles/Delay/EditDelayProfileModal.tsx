import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import { PropsOf } from 'typings/props';
import EditDelayProfileModalContentConnector from './EditDelayProfileModalContentConnector';

interface EditDelayProfileModalProps
  extends Omit<
    PropsOf<typeof EditDelayProfileModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function EditDelayProfileModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditDelayProfileModalProps) {
  return (
    <Modal size={sizes.MEDIUM} isOpen={isOpen} onModalClose={onModalClose}>
      <EditDelayProfileModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditDelayProfileModal;
