import Box from '@mui/material/Box';
import { SxProps, Theme } from '@mui/material/styles';
import React, { ReactNode } from 'react';

interface VirtualTableRowCellProps {
  className?: string;
  sx?: SxProps<Theme>;
  children?: string | ReactNode;
}

function VirtualTableRowCell(props: VirtualTableRowCellProps) {
  const { className, children, sx } = props;

  return (
    <Box
      className={className}
      sx={[
        {
          overflow: 'hidden',
          maxWidth: '100%',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          padding: '8px',
          borderTop: '1px solid var(--borderColor)',
          lineHeight: 1.52857143,
          flexGrow: 0,
          flexShrink: 1,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
}

export default VirtualTableRowCell;
