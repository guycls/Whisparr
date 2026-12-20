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
import { DELAY_PROFILE } from 'Helpers/dragTypes';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import DelayProfile from './DelayProfile';

const sxDelayProfilePlaceholder = (theme: Theme) => ({
  width: '100%',
  height: 30,
  borderBottom: `1px dotted ${theme.palette.divider}`,
});

const sxDelayProfilePlaceholderBefore = (theme: Theme) => ({
  mb: theme.spacing(1),
});

const sxDelayProfilePlaceholderAfter = (theme: Theme) => ({
  mt: theme.spacing(1),
});

const delayProfileDragSource = {
  beginDrag(item: AnyObject) {
    return item;
  },

  endDrag(props: AnyObject, monitor: DragSourceMonitor) {
    props.onDelayProfileDragEnd(monitor.getItem(), monitor.didDrop());
  },
};

const delayProfileDropTarget = {
  hover(props: AnyObject, monitor: DropTargetMonitor, component: Component) {
    const dragIndex = monitor.getItem<{ order: number }>().order;
    const hoverIndex = props.order;

    const hoverBoundingRect = (
      findDOMNode(component) as Element
    ).getBoundingClientRect();
    const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
    const clientOffset = monitor.getClientOffset() as XYCoord;
    const hoverClientY = clientOffset.y - hoverBoundingRect.top;

    if (dragIndex === hoverIndex) {
      return;
    }

    // When moving up, only trigger if drag position is above 50% and
    // when moving down, only trigger if drag position is below 50%.
    // If we're moving down the hoverIndex needs to be increased
    // by one so it's ordered properly. Otherwise the hoverIndex will work.

    if (dragIndex < hoverIndex && hoverClientY > hoverMiddleY) {
      props.onDelayProfileDragMove(dragIndex, hoverIndex + 1);
    } else if (dragIndex > hoverIndex && hoverClientY < hoverMiddleY) {
      props.onDelayProfileDragMove(dragIndex, hoverIndex);
    }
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
  };
}

interface DelayProfileDragSourceProps extends PropsOf<typeof DelayProfile> {
  id: number;
  order: number;
  index?: number;
  isDragging: boolean;
  isDraggingUp?: boolean;
  isDraggingDown?: boolean;
  isOver: boolean;
  connectDragSource: ConnectDragSource;
  connectDropTarget: ConnectDropTarget;
  onDelayProfileDragMove(dragIndex: number, dropIndex: number): void;
  onDelayProfileDragEnd(item: { id: number }, didDrop: boolean): void;
}

class DelayProfileDragSource extends Component<DelayProfileDragSourceProps> {
  //
  // Render

  render() {
    const {
      id,
      order,
      isDragging,
      isDraggingUp,
      isDraggingDown,
      isOver,
      connectDragSource,
      connectDropTarget,
      ...otherProps
    } = this.props;

    const isBefore = !isDragging && isDraggingUp && isOver;
    const isAfter = !isDragging && isDraggingDown && isOver;

    // if (isDragging && !isOver) {
    //   return null;
    // }

    return connectDropTarget(
      <div style={{ padding: '4px 0' }}>
        {isBefore && (
          <Box
            sx={[sxDelayProfilePlaceholder, sxDelayProfilePlaceholderBefore]}
          />
        )}

        <DelayProfile
          id={id}
          order={order}
          isDragging={isDragging}
          isOver={isOver}
          {...otherProps}
          connectDragSource={connectDragSource}
        />

        {isAfter && (
          <Box
            sx={[sxDelayProfilePlaceholder, sxDelayProfilePlaceholderAfter]}
          />
        )}
      </div>
    );
  }
}

// The parent also passes isDragging, which the collected value replaces
type DelayProfileDragSourceOwnProps = Omit<
  DelayProfileDragSourceProps,
  'isDragging' | 'isOver' | 'connectDragSource' | 'connectDropTarget'
> & {
  isDragging?: boolean;
};

export default DropTarget(
  DELAY_PROFILE,
  delayProfileDropTarget,
  collectDropTarget
)(
  DragSource(
    DELAY_PROFILE,
    delayProfileDragSource,
    collectDragSource
  )(DelayProfileDragSource)
) as unknown as ComponentType<DelayProfileDragSourceOwnProps>;
