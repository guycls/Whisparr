import Box from '@mui/material/Box';
import React from 'react';
import Button from 'Components/Link/Button';
import Modal from 'Components/Modal/Modal';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds, sizes } from 'Helpers/Props';
import translate from 'Utilities/String/translate';

interface MoveSeriesModalProps {
  originalPath?: string;
  destinationPath?: string;
  destinationRootFolder?: string;
  isOpen: boolean;
  onModalClose(): void;
  onSavePress(): void;
  onMoveSeriesPress(): void;
}

function MoveSeriesModal(props: MoveSeriesModalProps) {
  const {
    originalPath,
    destinationPath,
    destinationRootFolder,
    isOpen,
    onModalClose,
    onSavePress,
    onMoveSeriesPress,
  } = props;

  if (isOpen && !originalPath && !destinationPath && !destinationRootFolder) {
    console.error(
      'originalPath and destinationPath OR destinationRootFolder must be provided'
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      size={sizes.MEDIUM}
      closeOnBackgroundClick={false}
      onModalClose={onModalClose}
    >
      <ModalContent showCloseButton={true} onModalClose={onModalClose}>
        <ModalHeader>{translate('MoveFiles')}</ModalHeader>

        <ModalBody>
          {destinationRootFolder
            ? translate('MoveSiteFoldersToRootFolder', {
                destinationRootFolder,
              })
            : translate('MoveSiteFoldersToNewPath', {
                originalPath,
                destinationPath,
              })}
        </ModalBody>

        <ModalFooter>
          <Box sx={{ mr: 'auto' }}>
            <Button onPress={onSavePress}>
              {translate('MoveSiteFoldersDontMoveFiles')}
            </Button>
          </Box>

          <Button kind={kinds.DANGER} onPress={onMoveSeriesPress}>
            {translate('MoveSiteFoldersMoveFiles')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default MoveSeriesModal;
