import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import { PropsOf } from 'typings/props';
import EditRemotePathMappingModalContentConnector from './EditRemotePathMappingModalContentConnector';

interface EditRemotePathMappingModalProps
  extends Omit<
    PropsOf<typeof EditRemotePathMappingModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function EditRemotePathMappingModal({
  isOpen,
  onModalClose,
  ...otherProps
}: EditRemotePathMappingModalProps) {
  return (
    <Modal size={sizes.MEDIUM} isOpen={isOpen} onModalClose={onModalClose}>
      <EditRemotePathMappingModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default EditRemotePathMappingModal;
