import Box from '@mui/material/Box';
import { SxProps, Theme } from '@mui/material/styles';
import React, { Component, CSSProperties } from 'react';
import { ConnectDragSource } from 'react-dnd';
import CheckInput from 'Components/Form/CheckInput';
import TextInput from 'Components/Form/TextInput';
import Icon from 'Components/Icon';
import Label from 'Components/Label';
import IconButton from 'Components/Link/IconButton';
import { icons } from 'Helpers/Props';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import QualityProfileItemDragSource from './QualityProfileItemDragSource';
import { OnSizeChangeArguments } from './QualityProfileItemSize';

const sxQualityProfileItemGroup = (theme: Theme) => ({
  width: '100%',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: '4px',
  bgcolor: theme.palette.action.hover,
});

const sxEditGroups = (theme: Theme) => ({
  bgcolor: theme.palette.action.hover,
});

const sxEditSizes = (theme: Theme) => ({
  p: theme.spacing(1),
});

const sxEditSizesName = (theme: Theme) => ({
  ml: theme.spacing(1),
  mb: theme.spacing(0.5),
});

const sxQualityProfileItemGroupInfo = {
  display: 'flex',
  alignItems: 'stretch',
  width: '100%',
};

const sxCheckInputContainer = {
  display: 'flex',
  alignItems: 'center',
};

const sxNameInput = (theme: Theme) => ({
  mt: theme.spacing(0.5),
  mr: theme.spacing(1.25),
});

const sxNameContainer = {
  display: 'flex',
  alignItems: 'center',
  flexGrow: 1,
};

const sxName = {
  flexShrink: 0,
};

const sxNotAllowed = (theme: Theme) => ({
  color: theme.palette.divider,
});

const sxGroupQualities = (theme: Theme) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  flexGrow: 1,
  flexWrap: 'wrap',
  margin: theme.spacing(0.25, 0, 0.25, 1.25),
});

const sxQualityNameContainer = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'stretch',
  flexGrow: 1,
  mb: 0,
  ml: theme.spacing(0.25),
  fontWeight: 'normal',
});

const sxQualityNameLabel = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'stretch',
  flexGrow: 1,
  mb: 0,
  ml: theme.spacing(0.25),
  fontWeight: 'normal',
  cursor: 'pointer',
});

const sxDeleteGroupButton = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  mr: theme.spacing(0.625),
  ml: theme.spacing(1),
  width: 20,
});

const sxDragHandle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  ml: 'auto',
  width: 40,
  textAlign: 'center',
  cursor: 'grab',
};

const sxDragIcon = {
  top: '0',
};

const sxIsDragging = {
  opacity: 0.25,
};

const sxItems = (theme: Theme) => ({
  margin: theme.spacing(0, 6.25, 0, 4.375),
});

interface QualityProfileItemGroupProps {
  editGroups?: boolean;
  editSizes?: boolean;
  groupId: number;
  name: string;
  allowed: boolean;
  items: AnyObject[];
  qualityIndex: string;
  isDragging: boolean;
  isDraggingUp?: boolean;
  isDraggingDown?: boolean;
  connectDragSource: ConnectDragSource;
  onItemGroupAllowedChange?(groupId: number, value: unknown): void;
  onQualityProfileItemAllowedChange: AnyFunction;
  onItemGroupNameChange?(groupId: number, value: unknown): void;
  onDeleteGroupPress?(groupId: number, value: unknown): void;
  onQualityProfileItemDragMove: AnyFunction;
  onQualityProfileItemDragEnd(didDrop: boolean): void;
  onSizeChange?(sizes: OnSizeChangeArguments): void;
}

class QualityProfileItemGroup extends Component<QualityProfileItemGroupProps> {
  static defaultProps = {
    // The drag preview will not connect the drag handle.
    connectDragSource: (node: unknown) => node,
  };

  //
  // Listeners

  onAllowedChange = ({ value }: InputChanged) => {
    const { groupId, onItemGroupAllowedChange } = this.props;

    onItemGroupAllowedChange?.(groupId, value);
  };

  onNameChange = ({ value }: InputChanged) => {
    const { groupId, onItemGroupNameChange } = this.props;

    onItemGroupNameChange?.(groupId, value);
  };

  // This receives a press event, so value is always undefined
  onDeleteGroupPress = ({ value }: AnyObject) => {
    const { groupId, onDeleteGroupPress } = this.props;

    onDeleteGroupPress?.(groupId, value);
  };

  //
  // Render

  render() {
    const {
      editGroups,
      editSizes,
      groupId,
      name,
      allowed,
      items,
      qualityIndex,
      isDragging,
      isDraggingUp,
      isDraggingDown,
      connectDragSource,
      onQualityProfileItemAllowedChange,
      onQualityProfileItemDragMove,
      onQualityProfileItemDragEnd,
      onSizeChange,
    } = this.props;

    if (editSizes) {
      return (
        <Box sx={[sxQualityProfileItemGroup, sxEditSizes] as SxProps<Theme>}>
          <Box
            sx={[sxEditSizesName, !allowed && sxNotAllowed] as SxProps<Theme>}
          >
            {name}
          </Box>

          {items
            .map(({ quality, minSize, maxSize, preferredSize }, index) => {
              return (
                <QualityProfileItemDragSource
                  key={quality.id}
                  editGroups={false}
                  editSizes={true}
                  groupId={groupId}
                  qualityId={quality.id}
                  name={quality.name}
                  allowed={allowed}
                  items={items}
                  minSize={minSize}
                  maxSize={maxSize}
                  preferredSize={preferredSize}
                  qualityIndex={`${qualityIndex}.${index + 1}`}
                  isDragging={isDragging}
                  isInGroup={true}
                  onQualityProfileItemAllowedChange={
                    onQualityProfileItemAllowedChange
                  }
                  onQualityProfileItemDragMove={onQualityProfileItemDragMove}
                  onQualityProfileItemDragEnd={onQualityProfileItemDragEnd}
                  onSizeChange={onSizeChange}
                />
              );
            })
            .reverse()}
        </Box>
      );
    }

    return (
      <Box
        sx={
          [
            sxQualityProfileItemGroup,
            editGroups && sxEditGroups,
            isDragging && sxIsDragging,
          ] as SxProps<Theme>
        }
      >
        <Box sx={sxQualityProfileItemGroupInfo}>
          {editGroups && (
            <Box sx={sxQualityNameContainer}>
              <IconButton
                name={icons.UNGROUP}
                title={translate('Ungroup')}
                onPress={this.onDeleteGroupPress}
                sx={sxDeleteGroupButton}
              />

              <Box sx={sxNameInput}>
                <TextInput
                  name="name"
                  value={name}
                  onChange={this.onNameChange}
                />
              </Box>
            </Box>
          )}

          {!editGroups && (
            <Box sx={sxQualityNameLabel}>
              <Box sx={sxCheckInputContainer}>
                <CheckInput
                  name="allowed"
                  value={allowed}
                  onChange={this.onAllowedChange}
                />
              </Box>

              <Box sx={sxNameContainer}>
                <Box sx={[sxName, !allowed && sxNotAllowed]}>{name}</Box>

                <Box sx={sxGroupQualities}>
                  {items
                    .map(({ quality }) => {
                      return <Label key={quality.id}>{quality.name}</Label>;
                    })
                    .reverse()}
                </Box>
              </Box>
            </Box>
          )}

          {connectDragSource(
            <div style={sxDragHandle as CSSProperties}>
              <Box sx={sxDragIcon}>
                <Icon name={icons.REORDER} title={translate('Reorder')} />
              </Box>
            </div>
          )}
        </Box>

        {editGroups && (
          <Box sx={sxItems}>
            {items
              .map(({ quality }, index) => {
                return (
                  <QualityProfileItemDragSource
                    key={quality.id}
                    editGroups={editGroups}
                    editSizes={false}
                    groupId={groupId}
                    qualityId={quality.id}
                    name={quality.name}
                    allowed={allowed}
                    items={items}
                    qualityIndex={`${qualityIndex}.${index + 1}`}
                    isDragging={isDragging}
                    isDraggingUp={isDraggingUp}
                    isDraggingDown={isDraggingDown}
                    isInGroup={true}
                    onQualityProfileItemAllowedChange={
                      onQualityProfileItemAllowedChange
                    }
                    onQualityProfileItemDragMove={onQualityProfileItemDragMove}
                    onQualityProfileItemDragEnd={onQualityProfileItemDragEnd}
                    onSizeChange={onSizeChange}
                  />
                );
              })
              .reverse()}
          </Box>
        )}
      </Box>
    );
  }
}

export default QualityProfileItemGroup;
