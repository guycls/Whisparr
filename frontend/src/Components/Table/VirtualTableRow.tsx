import Box from '@mui/material/Box';
import { SxProps, Theme } from '@mui/material/styles';
import React, { CSSProperties, ReactNode } from 'react';

interface VirtualTableRowProps {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  sx?: SxProps<Theme>;
}

function VirtualTableRow(props: VirtualTableRowProps) {
  const { className, children, style, sx, ...otherProps } = props;

  return (
    <Box
      className={className}
      style={style}
      sx={[
        {
          display: 'flex',
          transition: 'background-color 500ms',
          '&:hover': {
            backgroundColor: 'var(--tableRowHoverBackgroundColor)',
          },
          '@media (max-width: 992px)': {
            overflowX: 'visible !important',
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...otherProps}
    >
      {children}
    </Box>
  );
}

export default VirtualTableRow;
