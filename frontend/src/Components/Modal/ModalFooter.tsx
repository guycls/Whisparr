import DialogActions from '@mui/material/DialogActions';
import { SxProps, Theme } from '@mui/material/styles';
import React, { ReactNode } from 'react';

interface ModalFooterProps {
  className?: string;
  children?: ReactNode;
  sx?: SxProps<Theme>;
}

function ModalFooter(props: ModalFooterProps) {
  const { children, ...otherProps } = props;

  return <DialogActions {...otherProps}>{children}</DialogActions>;
}

export default ModalFooter;
