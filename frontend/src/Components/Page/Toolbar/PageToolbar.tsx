import Toolbar from '@mui/material/Toolbar';
import React, { ReactNode } from 'react';

interface PageToolbarProps {
  className?: string;
  children: ReactNode;
}

function PageToolbar(props: PageToolbarProps) {
  const { className, children } = props;

  return (
    <Toolbar
      className={className}
      variant="dense"
      disableGutters={true}
      sx={{
        flex: '0 0 auto',
        height: 56,
        minHeight: 56,
        justifyContent: 'space-between',
        alignItems: 'stretch',
        bgcolor: 'transparent',
        backgroundImage: 'none',
        px: { xs: '10px', md: '12px' },
      }}
    >
      {children}
    </Toolbar>
  );
}

export default PageToolbar;
