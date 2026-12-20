import React from 'react';
import Modal from 'Components/Modal/Modal';
import CalendarLinkModalContentConnector from './CalendarLinkModalContentConnector';

interface CalendarLinkModalProps {
  isOpen: boolean;
  onModalClose(): void;
}

function CalendarLinkModal(props: CalendarLinkModalProps) {
  const { isOpen, onModalClose } = props;

  return (
    <Modal isOpen={isOpen} onModalClose={onModalClose}>
      <CalendarLinkModalContentConnector onModalClose={onModalClose} />
    </Modal>
  );
}

export default CalendarLinkModal;
