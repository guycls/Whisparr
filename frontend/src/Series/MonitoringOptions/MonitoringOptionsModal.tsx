import React from 'react';
import Modal from 'Components/Modal/Modal';
import { PropsOf } from 'typings/props';
import MonitoringOptionsModalContentConnector from './MonitoringOptionsModalContentConnector';

interface MonitoringOptionsModalProps
  extends Omit<
    PropsOf<typeof MonitoringOptionsModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function MonitoringOptionsModal({
  isOpen,
  onModalClose,
  ...otherProps
}: MonitoringOptionsModalProps) {
  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <MonitoringOptionsModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default MonitoringOptionsModal;
