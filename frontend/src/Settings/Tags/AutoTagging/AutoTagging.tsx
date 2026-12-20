import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { useCallback, useState } from 'react';
import { Tag } from 'App/State/TagsAppState';
import Card from 'Components/Card';
import Label from 'Components/Label';
import IconButton from 'Components/Link/IconButton';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import TagList from 'Components/TagList';
import { icons, kinds } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import EditAutoTaggingModal from './EditAutoTaggingModal';

const sxAutoTagging = (theme: Theme) => ({
  width: 300,
  m: theme.spacing(1.25),
});

const sxNameContainer = {
  display: 'flex',
  justifyContent: 'space-between',
};

const sxName = (theme: Theme) => ({
  mb: theme.spacing(2.5),
  fontWeight: 300,
  fontSize: 24,
  overflow: 'hidden',
  maxWidth: '100%',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const sxCloneButton = {
  height: 36,
};

interface AutoTaggingProps {
  id: number;
  name: string;
  specifications: AnyObject[];
  tags: number[];
  tagList: Tag[];
  isDeleting: boolean;
  onConfirmDeleteAutoTagging(id: number): void;
  onCloneAutoTaggingPress(id: number): void;
}

export default function AutoTagging(props: AutoTaggingProps) {
  const {
    id,
    name,
    tags,
    tagList,
    specifications,
    isDeleting,
    onConfirmDeleteAutoTagging,
    onCloneAutoTaggingPress,
  } = props;

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const onEditPress = useCallback(() => {
    setIsEditModalOpen(true);
  }, [setIsEditModalOpen]);

  const onEditModalClose = useCallback(() => {
    setIsEditModalOpen(false);
  }, [setIsEditModalOpen]);

  const onDeletePress = useCallback(() => {
    setIsEditModalOpen(false);
    setIsDeleteModalOpen(true);
  }, [setIsEditModalOpen, setIsDeleteModalOpen]);

  const onDeleteModalClose = useCallback(() => {
    setIsDeleteModalOpen(false);
  }, [setIsDeleteModalOpen]);

  const onConfirmDelete = useCallback(() => {
    onConfirmDeleteAutoTagging(id);
  }, [id, onConfirmDeleteAutoTagging]);

  const onClonePress = useCallback(() => {
    onCloneAutoTaggingPress(id);
  }, [id, onCloneAutoTaggingPress]);

  return (
    <Box sx={sxAutoTagging}>
      <Card overlayContent={true} onPress={onEditPress}>
        <Box sx={sxNameContainer}>
          <Box sx={sxName}>{name}</Box>

          <div>
            <IconButton
              title={translate('CloneAutoTag')}
              name={icons.CLONE}
              onPress={onClonePress}
              sx={sxCloneButton}
            />
          </div>
        </Box>

        <TagList tags={tags} tagList={tagList} />

        <div>
          {specifications.map((item, index) => {
            if (!item) {
              return null;
            }

            let kind: Kind = kinds.DEFAULT;
            if (item.required) {
              kind = kinds.SUCCESS;
            }
            if (item.negate) {
              kind = kinds.DANGER;
            }

            return (
              <Label key={index} kind={kind}>
                {item.name}
              </Label>
            );
          })}
        </div>

        <EditAutoTaggingModal
          id={id}
          isOpen={isEditModalOpen}
          onModalClose={onEditModalClose}
          onDeleteAutoTaggingPress={onDeletePress}
        />

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          kind={kinds.DANGER}
          title={translate('DeleteAutoTag')}
          message={translate('DeleteAutoTagHelpText', { name })}
          confirmLabel={translate('Delete')}
          isSpinning={isDeleting}
          onConfirm={onConfirmDelete}
          onCancel={onDeleteModalClose}
        />
      </Card>
    </Box>
  );
}
