import React from 'react';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import { PropsOf } from 'typings/props';
import SelectPerformerSitesModalContent from './SelectPerformerSitesModalContent';

interface SelectPerformerSitesModalProps
  extends Omit<
    PropsOf<typeof SelectPerformerSitesModalContent>,
    'onModalClose'
  > {
  isOpen: boolean;
  onModalClose(): void;
}

function SelectPerformerSitesModal(props: SelectPerformerSitesModalProps) {
  const { isOpen, onModalClose, ...otherProps } = props;

  return (
    <Modal isOpen={isOpen} size={sizes.LARGE} onModalClose={onModalClose}>
      <SelectPerformerSitesModalContent
        {...otherProps}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}

export default SelectPerformerSitesModal;
