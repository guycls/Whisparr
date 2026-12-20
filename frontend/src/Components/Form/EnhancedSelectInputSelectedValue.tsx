import Box from '@mui/material/Box';
import { SxProps, Theme } from '@mui/material/styles';
import React, { ReactNode } from 'react';

interface EnhancedSelectInputSelectedValueProps {
  className?: string;
  children?: ReactNode;
  isDisabled: boolean;
  sx?: SxProps<Theme>;
}

function EnhancedSelectInputSelectedValue(
  props: EnhancedSelectInputSelectedValueProps
) {
  const { className, children, isDisabled, sx } = props;

  return (
    <Box
      className={className}
      sx={[
        {
          flex: '1 1 auto',
          color: isDisabled ? 'text.disabled' : undefined,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
}

EnhancedSelectInputSelectedValue.defaultProps = {
  isDisabled: false,
};

export default EnhancedSelectInputSelectedValue;
