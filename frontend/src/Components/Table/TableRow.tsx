import { SxProps, Theme } from '@mui/material/styles';
import MuiTableRow from '@mui/material/TableRow';
import React, { ReactNode } from 'react';

interface TableRowProps {
  className?: string;
  children?: ReactNode;
  overlayContent?: boolean;
  sx?: SxProps<Theme>;
}

function TableRow(props: TableRowProps) {
  const { className, children, ...otherProps } = props;

  return (
    <MuiTableRow className={className} hover={true} {...otherProps}>
      {children}
    </MuiTableRow>
  );
}

export default TableRow;
