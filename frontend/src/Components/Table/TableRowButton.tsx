import { SxProps, Theme } from '@mui/material/styles';
import React, { ReactNode, SyntheticEvent } from 'react';
import getPressableProps, { pressableSx } from './getPressableProps';
import TableRow from './TableRow';

interface TableRowButtonProps {
  className?: string;
  children?: ReactNode;
  overlayContent?: boolean;
  sx?: SxProps<Theme>;
  onPress(event: SyntheticEvent): void;
}

function TableRowButton(props: TableRowButtonProps) {
  const { sx, onPress, ...otherProps } = props;

  return (
    <TableRow
      sx={[
        pressableSx,
        {
          transition: 'background-color 500ms',
          '&:hover': {
            backgroundColor: 'var(--tableRowHoverBackgroundColor)',
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...otherProps}
      {...getPressableProps(onPress)}
    />
  );
}

export default TableRowButton;
