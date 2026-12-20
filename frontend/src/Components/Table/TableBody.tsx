import MuiTableBody from '@mui/material/TableBody';
import React, { ReactNode } from 'react';

interface TableBodyProps {
  children?: ReactNode;
}

function TableBody({ children, ...otherProps }: TableBodyProps) {
  return <MuiTableBody {...otherProps}>{children}</MuiTableBody>;
}

export default TableBody;
