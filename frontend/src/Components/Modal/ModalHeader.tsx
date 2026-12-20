import DialogTitle from '@mui/material/DialogTitle';
import React, { ReactNode } from 'react';

interface ModalHeaderProps {
  className?: string;
  children?: ReactNode;
}

function ModalHeader(props: ModalHeaderProps) {
  const { children, ...otherProps } = props;

  return <DialogTitle {...otherProps}>{children}</DialogTitle>;
}

export default ModalHeader;
