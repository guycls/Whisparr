import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import { PropsOf } from 'typings/props';
import SeriesHistoryModalContentConnector from './SeriesHistoryModalContentConnector';

interface SeriesHistoryModalProps
  extends Omit<
    PropsOf<typeof SeriesHistoryModalContentConnector>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function SeriesHistoryModal(props: SeriesHistoryModalProps) {
  const { isOpen, onModalClose, ...otherProps } = props;

  return (
    <Modal
      isOpen={isOpen}
      size={sizes.EXTRA_EXTRA_LARGE}
      onModalClose={onModalClose}
    >
      <SeriesHistoryModalContentConnector
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default SeriesHistoryModal;
