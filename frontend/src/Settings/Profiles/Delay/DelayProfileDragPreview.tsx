import Box from '@mui/material/Box';
import React, { Component, CSSProperties } from 'react';
import { DragLayer, DragLayerMonitor } from 'react-dnd';
import DragPreviewLayer from 'Components/DragPreviewLayer';
import { DELAY_PROFILE } from 'Helpers/dragTypes';
import { PropsOf } from 'typings/props';
import DelayProfile from './DelayProfile';

const sxDragPreview = {
  opacity: 0.75,
};

const dragHandleWidth = parseInt('40px');

function collectDragLayer(monitor: DragLayerMonitor) {
  return {
    item: monitor.getItem(),
    itemType: monitor.getItemType(),
    currentOffset: monitor.getSourceClientOffset(),
  };
}

interface DelayProfileDragPreviewProps {
  width: number;
  item: PropsOf<typeof DelayProfile>;
  itemType: ReturnType<DragLayerMonitor['getItemType']>;
  currentOffset: ReturnType<DragLayerMonitor['getSourceClientOffset']>;
}

class DelayProfileDragPreview extends Component<DelayProfileDragPreviewProps> {
  //
  // Render

  render() {
    const { width, item, itemType, currentOffset } = this.props;

    if (!currentOffset || itemType !== DELAY_PROFILE) {
      return null;
    }

    // The offset is shifted because the drag handle is on the right edge of the
    // list item and the preview is wider than the drag handle.

    const { x, y } = currentOffset;
    const handleOffset = width - dragHandleWidth;
    const transform = `translate3d(${x - handleOffset}px, ${y}px, 0)`;

    const style: CSSProperties = {
      width,
      position: 'absolute',
      WebkitTransform: transform,
      msTransform: transform,
      transform,
    };

    return (
      <DragPreviewLayer>
        <Box style={style} sx={sxDragPreview}>
          <DelayProfile
            isDragging={false}
            {...(item as Omit<PropsOf<typeof DelayProfile>, 'isDragging'>)}
          />
        </Box>
      </DragPreviewLayer>
    );
  }
}

export default DragLayer(collectDragLayer)(DelayProfileDragPreview);
