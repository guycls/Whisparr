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
import Column from 'Components/Table/Column';
import { TABLE_COLUMN } from 'Helpers/dragTypes';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import TableOptionsColumn from './TableOptionsColumn';

const columnDragSource = {
  beginDrag(column: Column) {
    return column;
  },

  endDrag(props: AnyObject, monitor: DragSourceMonitor) {
    props.onColumnDragEnd(monitor.getItem(), monitor.didDrop());
  },
};

const columnDropTarget = {
  hover(props: AnyObject, monitor: DropTargetMonitor, component: Component) {
    const dragIndex = monitor.getItem<{ index: number }>().index;
    const hoverIndex = props.index;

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

    // Dragging downwards
    if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
      return;
    }

    // Dragging upwards
    if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
      return;
    }

    props.onColumnDragMove(dragIndex, hoverIndex);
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

interface TableOptionsColumnDragSourceProps {
  name: string;
  label: Column['label'];
  isVisible: boolean;
  isModifiable: boolean;
  index: number;
  isDragging: boolean;
  isDraggingUp?: boolean;
  isDraggingDown?: boolean;
  isOver: boolean;
  connectDragSource: ConnectDragSource;
  connectDropTarget: ConnectDropTarget;
  onVisibleChange: AnyFunction;
  onColumnDragMove(dragIndex: number, hoverIndex: number): void;
  onColumnDragEnd(value: unknown, value1: unknown): void;
}

class TableOptionsColumnDragSource extends Component<TableOptionsColumnDragSourceProps> {
  //
  // Render

  render() {
    const {
      name,
      label,
      isVisible,
      isModifiable,
      index,
      isDragging,
      isDraggingUp,
      isDraggingDown,
      isOver,
      connectDragSource,
      connectDropTarget,
      onVisibleChange,
    } = this.props;

    const isBefore = !isDragging && isDraggingUp && isOver;
    const isAfter = !isDragging && isDraggingDown && isOver;

    // if (isDragging && !isOver) {
    //   return null;
    // }

    return connectDropTarget(
      <div style={{ padding: '4px 0' }}>
        {isBefore && (
          <div
            style={{
              width: '100%',
              height: 36,
              border: '1px dotted #aaa',
              borderRadius: 4,
              marginBottom: 8,
            }}
          />
        )}

        <TableOptionsColumn
          name={name}
          label={typeof label === 'function' ? label() : label}
          isVisible={isVisible}
          isModifiable={isModifiable}
          index={index}
          isDragging={isDragging}
          isOver={isOver}
          connectDragSource={connectDragSource}
          onVisibleChange={onVisibleChange}
        />

        {isAfter && (
          <div
            style={{
              width: '100%',
              height: 36,
              border: '1px dotted #aaa',
              borderRadius: 4,
              marginTop: 8,
            }}
          />
        )}
      </div>
    );
  }
}

// The parent also passes isDragging, which the collected value replaces
type TableOptionsColumnDragSourceOwnProps = Omit<
  TableOptionsColumnDragSourceProps,
  'isDragging' | 'isOver' | 'connectDragSource' | 'connectDropTarget'
> & {
  isDragging?: boolean;
};

export default DropTarget(
  TABLE_COLUMN,
  columnDropTarget,
  collectDropTarget
)(
  DragSource(
    TABLE_COLUMN,
    columnDragSource,
    collectDragSource
  )(TableOptionsColumnDragSource)
) as unknown as ComponentType<TableOptionsColumnDragSourceOwnProps>;
