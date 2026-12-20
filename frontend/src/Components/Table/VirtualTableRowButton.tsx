import React, { CSSProperties, ReactNode, SyntheticEvent } from 'react';
import getPressableProps, { pressableSx } from './getPressableProps';
import VirtualTableRow from './VirtualTableRow';

interface VirtualTableRowButtonProps {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  onPress(event: SyntheticEvent): void;
}

function VirtualTableRowButton(props: VirtualTableRowButtonProps) {
  const { onPress, ...otherProps } = props;

  return (
    <VirtualTableRow
      sx={pressableSx}
      {...otherProps}
      {...getPressableProps(onPress)}
    />
  );
}

export default VirtualTableRowButton;
