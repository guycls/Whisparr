import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import { PropsOf } from 'typings/props';
import EditReleaseProfileModalContentConnector from './EditReleaseProfileModalContentConnector';

interface EditReleaseProfileModalProps
  extends Omit<
    PropsOf<typeof EditReleaseProfileModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function EditReleaseProfileModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditReleaseProfileModalProps) {
  return (
    <Modal size={sizes.MEDIUM} isOpen={isOpen} onModalClose={onModalClose}>
      <EditReleaseProfileModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditReleaseProfileModal;
