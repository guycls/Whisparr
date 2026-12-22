import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component, ComponentType } from 'react';
import {
  ConnectDragSource,
  ConnectDropTarget,
  DragSource,
  DragSourceConnector,
  DragSourceMonitor,
  DropTarget,
  DropTargetConnector,
  DropTargetMonitor,
  XYCoord,
} from 'react-dnd';
import { findDOMNode } from 'react-dom';
import { QUALITY_PROFILE_ITEM } from 'Helpers/dragTypes';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import QualityProfileItem from './QualityProfileItem';
import QualityProfileItemGroup from './QualityProfileItemGroup';
import { OnSizeChangeArguments } from './QualityProfileItemSize';

const sxQualityProfileItemPlaceholder = (theme: Theme) => ({
  width: '100%',
  height: 30,
  border: `1px dotted ${theme.palette.divider}`,
  borderRadius: '4px',
});

const sxQualityProfileItemPlaceholderBefore = (theme: Theme) => ({
  mb: theme.spacing(1),
});

const sxQualityProfileItemPlaceholderAfter = (theme: Theme) => ({
  mt: theme.spacing(1),
});

const qualityProfileItemDragSource = {
  beginDrag(props: AnyObject) {
    const { editGroups, qualityIndex, groupId, qualityId, name, allowed } =
      props;

    return {
      editGroups,
      qualityIndex,
      groupId,
      qualityId,
      isGroup: !qualityId,
      name,
      allowed,
    };
  },

  endDrag(props: AnyObject, monitor: DragSourceMonitor) {
    props.onQualityProfileItemDragEnd(monitor.didDrop());
  },
};

const qualityProfileItemDropTarget = {
  hover(
    props: AnyObject,
    monitor: DropTargetMonitor,
    component: Component<AnyObject>
  ) {
    const { qualityIndex: dragQualityIndex, isGroup: isDragGroup } =
      monitor.getItem<{ qualityIndex: string; isGroup: boolean }>();

    const dropQualityIndex = props.qualityIndex;
    const isDropGroupItem = !!(props.qualityId && props.groupId);

    // Use childNodeIndex to select the correct node to get the middle of so
    // we don't bounce between above and below causing rapid setState calls.
    const childNodeIndex =
      component.props.isOverCurrent && component.props.isDraggingUp ? 1 : 0;
    const componentDOMNode = (findDOMNode(component) as Element).children[
      childNodeIndex
    ];
    const hoverBoundingRect = componentDOMNode.getBoundingClientRect();
    const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
    const clientOffset = monitor.getClientOffset() as XYCoord;
    const hoverClientY = clientOffset.y - hoverBoundingRect.top;

    // If we're hovering over a child don't trigger on the parent
    if (!monitor.isOver({ shallow: true })) {
      return;
    }

    // Don't show targets for dropping on self
    if (dragQualityIndex === dropQualityIndex) {
      return;
    }

    // Don't allow a group to be dropped inside a group
    if (isDragGroup && isDropGroupItem) {
      return;
    }

    let dropPosition = null;

    // Determine drop position based on position over target
    if (hoverClientY > hoverMiddleY) {
      dropPosition = 'below';
    } else if (hoverClientY < hoverMiddleY) {
      dropPosition = 'above';
    } else {
      return;
    }

    props.onQualityProfileItemDragMove({
      dragQualityIndex,
      dropQualityIndex,
      dropPosition,
    });
  },
};

function collectDragSource(
  connect: DragSourceConnector,
  monitor: DragSourceMonitor
) {
  return {
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
  };
}

function collectDropTarget(
  connect: DropTargetConnector,
  monitor: DropTargetMonitor
) {
  return {
    connectDropTarget: connect.dropTarget(),
    isOver: monitor.isOver(),
    isOverCurrent: monitor.isOver({ shallow: true }),
  };
}

interface QualityProfileItemDragSourceProps {
  editGroups: boolean;
  editSizes: boolean;
  groupId?: number;
  qualityId?: number;
  name: string;
  allowed: boolean;
  items: AnyObject[];
  qualityIndex: string;
  isDragging: boolean;
  isDraggingUp?: boolean;
  isDraggingDown?: boolean;
  isOverCurrent: boolean;
  isInGroup?: boolean;
  minSize?: number | null;
  maxSize?: number | null;
  preferredSize?: number | null;
  connectDragSource: ConnectDragSource;
  connectDropTarget: ConnectDropTarget;
  onCreateGroupPress?(qualityId: number): void;
  onDeleteGroupPress?(groupId: number): void;
  onQualityProfileItemAllowedChange: AnyFunction;
  onItemGroupAllowedChange?: AnyFunction;
  onItemGroupNameChange?: AnyFunction;
  onQualityProfileItemDragMove(payload: {
    dragQualityIndex: string;
    dropQualityIndex: string;
    dropPosition: string;
  }): void;
  onQualityProfileItemDragEnd(didDrop: boolean): void;
  onSizeChange?(sizes: OnSizeChangeArguments): void;
}

class QualityProfileItemDragSource extends Component<QualityProfileItemDragSourceProps> {
  //
  // Render

  render() {
    const {
      editGroups,
      editSizes,
      groupId,
      qualityId,
      name,
      allowed,
      items,
      qualityIndex,
      isDragging,
      isDraggingUp,
      isDraggingDown,
      isOverCurrent,
      connectDragSource,
      connectDropTarget,
      onCreateGroupPress,
      onDeleteGroupPress,
      onQualityProfileItemAllowedChange,
      onItemGroupAllowedChange,
      onItemGroupNameChange,
      onQualityProfileItemDragMove,
      onQualityProfileItemDragEnd,
      minSize,
      maxSize,
      preferredSize,
      onSizeChange,
    } = this.props;

    const isBefore = !isDragging && isDraggingUp && isOverCurrent;
    const isAfter = !isDragging && isDraggingDown && isOverCurrent;

    return connectDropTarget(
      <div style={{ padding: '4px 0' }}>
        {isBefore && (
          <Box
            sx={[
              sxQualityProfileItemPlaceholder,
              sxQualityProfileItemPlaceholderBefore,
            ]}
          />
        )}

        {!!groupId && qualityId == null && (
          <QualityProfileItemGroup
            editGroups={editGroups}
            editSizes={editSizes}
            groupId={groupId}
            name={name}
            allowed={allowed}
            items={items}
            qualityIndex={qualityIndex}
            isDragging={isDragging}
            isDraggingUp={isDraggingUp}
            isDraggingDown={isDraggingDown}
            connectDragSource={connectDragSource}
            onDeleteGroupPress={onDeleteGroupPress}
            onQualityProfileItemAllowedChange={
              onQualityProfileItemAllowedChange
            }
            onItemGroupAllowedChange={onItemGroupAllowedChange}
            onItemGroupNameChange={onItemGroupNameChange}
            onQualityProfileItemDragMove={onQualityProfileItemDragMove}
            onQualityProfileItemDragEnd={onQualityProfileItemDragEnd}
            onSizeChange={onSizeChange}
          />
        )}

        {qualityId != null && (
          <QualityProfileItem
            editGroups={editGroups}
            editSizes={editSizes}
            minSize={minSize}
            maxSize={maxSize}
            preferredSize={preferredSize}
            onSizeChange={onSizeChange}
            groupId={groupId}
            qualityId={qualityId}
            name={name}
            allowed={allowed}
            qualityIndex={qualityIndex}
            isDragging={isDragging}
            isOverCurrent={isOverCurrent}
            connectDragSource={connectDragSource}
            onCreateGroupPress={onCreateGroupPress}
            onQualityProfileItemAllowedChange={
              onQualityProfileItemAllowedChange
            }
          />
        )}

        {isAfter && (
          <Box
            sx={[
              sxQualityProfileItemPlaceholder,
              sxQualityProfileItemPlaceholderAfter,
            ]}
          />
        )}
      </div>
    );
  }
}

// The parent also passes isDragging, which the collected value replaces
type QualityProfileItemDragSourceOwnProps = Omit<
  QualityProfileItemDragSourceProps,
  'isDragging' | 'isOverCurrent' | 'connectDragSource' | 'connectDropTarget'
> & {
  isDragging?: boolean;
};

export default DropTarget(
  QUALITY_PROFILE_ITEM,
  qualityProfileItemDropTarget,
  collectDropTarget
)(
  DragSource(
    QUALITY_PROFILE_ITEM,
    qualityProfileItemDragSource,
    collectDragSource
  )(QualityProfileItemDragSource)
) as unknown as ComponentType<QualityProfileItemDragSourceOwnProps>;
