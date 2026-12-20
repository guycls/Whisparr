import Box from '@mui/material/Box';
import React, { ReactNode } from 'react';

interface PageContentFooterProps {
  className?: string;
  children: ReactNode;
}

function PageContentFooter(props: PageContentFooterProps) {
  const { className, children } = props;

  return (
    <Box
      className={className}
      sx={{
        flex: '0 0 auto',
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      {children}
    </Box>
  );
}

export default PageContentFooter;
