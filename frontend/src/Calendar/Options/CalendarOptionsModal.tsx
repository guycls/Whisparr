import React from 'react';
import Modal from 'Components/Modal/Modal';
import CalendarOptionsModalContentConnector from './CalendarOptionsModalContentConnector';

interface CalendarOptionsModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function CalendarOptionsModal(props: CalendarOptionsModalProps) {
  const { isOpen, onModalClose } = props;

  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <CalendarOptionsModalContentConnector onModalClose={onModalClose} />
    </Modal>
  );
}

export default CalendarOptionsModal;
