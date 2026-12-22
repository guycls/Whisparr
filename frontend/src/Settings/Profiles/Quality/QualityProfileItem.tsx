import Box from '@mui/material/Box';
import { SxProps, Theme } from '@mui/material/styles';
import React, { Component, CSSProperties } from 'react';
import { ConnectDragSource } from 'react-dnd';
import CheckInput from 'Components/Form/CheckInput';
import Icon from 'Components/Icon';
import IconButton from 'Components/Link/IconButton';
import { icons } from 'Helpers/Props';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import QualityProfileItemSize, {
  OnSizeChangeArguments,
} from './QualityProfileItemSize';

const sxQualityProfileItem = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'stretch',
  width: '100%',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: '4px',
  bgcolor: theme.palette.action.hover,
});

const sxEditSizes = (theme: Theme) => ({
  flexDirection: 'column',
  p: theme.spacing(1),
});

const sxEditSizesName = (theme: Theme) => ({
  ml: theme.spacing(1),
  fontWeight: 'normal',
});

const sxIsInGroup = {
  borderStyle: 'dashed',
};

const sxNameInGroup = (theme: Theme) => ({
  ml: theme.spacing(1.75),
});

const sxNameInGroupPreview = (theme: Theme) => ({
  ml: theme.spacing(3.5),
});

const sxCheckInputContainer = (theme: Theme) => ({
  position: 'relative',
  mr: theme.spacing(0.5),
  mb: theme.spacing(0.625),
  ml: theme.spacing(1),
});

const sxCheckInput = (theme: Theme) => ({
  mt: theme.spacing(0.625),
});

const sxQualityNameContainer = (theme: Theme) => ({
  display: 'flex',
  flexGrow: 1,
  mb: 0,
  ml: theme.spacing(0.25),
  fontWeight: 'normal',
  lineHeight: 30,
  cursor: 'pointer',
});

const sxNotAllowed = (theme: Theme) => ({
  color: theme.palette.divider,
});

const sxCreateGroupButton = (theme: Theme) => ({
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

interface QualityProfileItemProps {
  editGroups?: boolean;
  editSizes?: boolean;
  isPreview: boolean;
  groupId?: number;
  qualityIndex?: string;
  qualityId: number;
  name: string;
  allowed: boolean;
  isDragging: boolean;
  isOverCurrent: boolean;
  isInGroup?: boolean;
  minSize?: number | null;
  maxSize?: number | null;
  preferredSize?: number | null;
  connectDragSource: ConnectDragSource;
  onCreateGroupPress?(qualityId: number): void;
  onQualityProfileItemAllowedChange?(qualityId: number, value: unknown): void;
  onSizeChange?(sizes: OnSizeChangeArguments): void;
}

class QualityProfileItem extends Component<QualityProfileItemProps> {
  static defaultProps = {
    isPreview: false,
    isOverCurrent: false,
    // The drag preview will not connect the drag handle.
    connectDragSource: (node: unknown) => node,
  };

  //
  // Listeners

  onAllowedChange = ({ value }: InputChanged) => {
    const { qualityId, onQualityProfileItemAllowedChange } = this.props;

    onQualityProfileItemAllowedChange?.(qualityId, value);
  };

  onCreateGroupPress = () => {
    const { qualityId, onCreateGroupPress } = this.props;

    onCreateGroupPress?.(qualityId);
  };

  //
  // Render

  render() {
    const {
      editGroups,
      editSizes,
      qualityId,
      minSize,
      maxSize,
      preferredSize,
      onSizeChange,
      isPreview,
      groupId,
      name,
      allowed,
      isDragging,
      connectDragSource,
    } = this.props;

    if (editSizes) {
      return (
        <Box
          sx={
            [
              sxQualityProfileItem,
              sxEditSizes,
              groupId && sxIsInGroup,
            ] as SxProps<Theme>
          }
        >
          <Box
            sx={[sxEditSizesName, !allowed && sxNotAllowed] as SxProps<Theme>}
          >
            {name}
          </Box>

          {onSizeChange ? (
            <QualityProfileItemSize
              id={qualityId}
              minSize={minSize}
              maxSize={maxSize}
              preferredSize={preferredSize}
              onSizeChange={onSizeChange}
            />
          ) : null}
        </Box>
      );
    }

    return (
      <Box
        sx={
          [
            sxQualityProfileItem,
            isDragging && sxIsDragging,
            groupId && sxIsInGroup,
          ] as SxProps<Theme>
        }
      >
        <Box component="label" sx={sxQualityNameContainer}>
          {editGroups && !groupId && !isPreview && (
            <IconButton
              name={icons.GROUP}
              title={translate('Group')}
              onPress={this.onCreateGroupPress}
              sx={sxCreateGroupButton}
            />
          )}

          {!editGroups && (
            <Box sx={[sxCheckInputContainer, sxCheckInput]}>
              <CheckInput
                name={name}
                value={allowed}
                isDisabled={!!groupId}
                onChange={this.onAllowedChange}
              />
            </Box>
          )}

          <Box
            sx={
              [
                isPreview && groupId
                  ? sxNameInGroupPreview
                  : (isPreview || groupId) && sxNameInGroup,
                !allowed && sxNotAllowed,
              ] as SxProps<Theme>
            }
          >
            {name}
          </Box>
        </Box>

        {connectDragSource(
          <div style={sxDragHandle as CSSProperties}>
            <Box sx={sxDragIcon}>
              <Icon title={translate('CreateGroup')} name={icons.REORDER} />
            </Box>
          </div>
        )}
      </Box>
    );
  }
}

export default QualityProfileItem;
