import DialogContent from '@mui/material/DialogContent';
import React, { ReactNode } from 'react';
import { scrollDirections } from 'Helpers/Props';

interface ModalBodyProps {
  className?: string;
  innerClassName?: string;
  children?: ReactNode;
  scrollDirection: string;
}

function ModalBody(props: ModalBodyProps) {
  const { children } = props;

  return <DialogContent dividers={true}>{children}</DialogContent>;
}

ModalBody.defaultProps = {
  scrollDirection: scrollDirections.VERTICAL,
};

export default ModalBody;
