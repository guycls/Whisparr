import React, { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import Modal from 'Components/Modal/Modal';
import { sizes } from 'Helpers/Props';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import EditAutoTaggingModalContent from './EditAutoTaggingModalContent';

interface EditAutoTaggingModalProps {
  id?: number;
  tagsFromId?: number;
  isOpen: boolean;
  onModalClose(): void;
  onDeleteAutoTaggingPress?(): void;
}

export default function EditAutoTaggingModal(props: EditAutoTaggingModalProps) {
  const { isOpen, onModalClose: onOriginalModalClose, ...otherProps } = props;

  const dispatch = useDispatch();
  const [height, setHeight] = useState<number | 'auto'>('auto');

  const onContentHeightChange = useCallback(
    (h: number) => {
      if (height === 'auto' || h > height) {
        setHeight(h);
      }
    },
    [height, setHeight]
  );

  const onModalClose = useCallback(() => {
    dispatch(clearPendingChanges({ section: 'settings.autoTaggings' }));
    onOriginalModalClose();
  }, [dispatch, onOriginalModalClose]);

  return (
    <Modal
      style={{ height: height === 'auto' ? 'auto' : `${height}px` }}
      isOpen={isOpen}
      size={sizes.LARGE}
      onModalClose={onModalClose}
    >
      <EditAutoTaggingModalContent
        {...otherProps}
        onContentHeightChange={onContentHeightChange}
        onModalClose={onModalClose}
      />
    </Modal>
  );
}
