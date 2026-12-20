import Box from '@mui/material/Box';
import React, { ReactNode } from 'react';

interface VirtualTableHeaderProps {
  children?: ReactNode;
}

function VirtualTableHeader({ children }: VirtualTableHeaderProps) {
  return <Box sx={{ display: 'flex' }}>{children}</Box>;
}

export default VirtualTableHeader;
