import React, { Component, CSSProperties } from 'react';
import { DragLayer, DragLayerMonitor } from 'react-dnd';
import DragPreviewLayer from 'Components/DragPreviewLayer';
import { TABLE_COLUMN } from 'Helpers/dragTypes';
import { PropsOf } from 'typings/props';
import TableOptionsColumn from './TableOptionsColumn';

const formGroupSmallWidth = parseInt('650px');
const formLabelLargeWidth = parseInt('250px');
const formLabelRightMarginWidth = parseInt('20px');
const dragHandleWidth = parseInt('40px');

function collectDragLayer(monitor: DragLayerMonitor) {
  return {
    item: monitor.getItem(),
    itemType: monitor.getItemType(),
    currentOffset: monitor.getSourceClientOffset(),
  };
}

interface TableOptionsColumnDragPreviewProps {
  item: PropsOf<typeof TableOptionsColumn>;
  itemType: ReturnType<DragLayerMonitor['getItemType']>;
  currentOffset: ReturnType<DragLayerMonitor['getSourceClientOffset']>;
}

class TableOptionsColumnDragPreview extends Component<TableOptionsColumnDragPreviewProps> {
  //
  // Render

  render() {
    const { item, itemType, currentOffset } = this.props;

    if (!currentOffset || itemType !== TABLE_COLUMN) {
      return null;
    }

    // The offset is shifted because the drag handle is on the right edge of the
    // list item and the preview is wider than the drag handle.

    const { x, y } = currentOffset;
    const handleOffset =
      formGroupSmallWidth -
      formLabelLargeWidth -
      formLabelRightMarginWidth -
      dragHandleWidth;
    const transform = `translate3d(${x - handleOffset}px, ${y}px, 0)`;

    const style: CSSProperties = {
      position: 'absolute',
      WebkitTransform: transform,
      msTransform: transform,
      transform,
    };

    return (
      <DragPreviewLayer>
        <div
          style={{
            ...style,
            width: 380,
            opacity: 0.75,
          }}
        >
          <TableOptionsColumn isDragging={false} {...item} />
        </div>
      </DragPreviewLayer>
    );
  }
}

export default DragLayer(collectDragLayer)(TableOptionsColumnDragPreview);
