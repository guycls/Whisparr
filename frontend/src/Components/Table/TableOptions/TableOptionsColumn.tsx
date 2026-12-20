import ListItem from '@mui/material/ListItem';
import React from 'react';
import { ConnectDragSource } from 'react-dnd';
import CheckInput from 'Components/Form/CheckInput';
import Icon from 'Components/Icon';
import Column from 'Components/Table/Column';
import { icons } from 'Helpers/Props';
import { AnyFunction } from 'typings/dynamic';

interface TableOptionsColumnProps {
  name: string;
  label: Column['label'];
  isVisible: boolean;
  isModifiable: boolean;
  index: number;
  isDragging?: boolean;
  isOver?: boolean;
  connectDragSource?: ConnectDragSource;
  onVisibleChange: AnyFunction;
}

function TableOptionsColumn(props: TableOptionsColumnProps) {
  const {
    name,
    label,
    isVisible,
    isModifiable,
    isDragging,
    connectDragSource,
    onVisibleChange,
  } = props;

  const labelText = typeof label === 'function' ? label() : label;

  return (
    <ListItem
      sx={{
        mb: '4px',
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'background.paper',
        opacity: isDragging ? 0.25 : 1,
      }}
      secondaryAction={
        connectDragSource
          ? connectDragSource(
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  cursor: 'grab',
                }}
              >
                <Icon name={icons.REORDER} />
              </span>
            )
          : undefined
      }
    >
      <CheckInput
        name={name}
        value={isVisible}
        helpText={labelText as string}
        isDisabled={isModifiable === false}
        onChange={onVisibleChange}
      />
    </ListItem>
  );
}

export default TableOptionsColumn;
