import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import React, { ReactNode } from 'react';

interface TableHeaderProps {
  children?: ReactNode;
}

function TableHeader(props: TableHeaderProps) {
  return (
    <TableHead>
      <TableRow>{props.children}</TableRow>
    </TableHead>
  );
}

export default TableHeader;
