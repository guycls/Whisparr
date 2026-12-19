import React, { SyntheticEvent } from 'react';
import getPressableProps, {
  pressableSx,
} from 'Components/Table/getPressableProps';
import TableRowCell, { TableRowCellProps } from './TableRowCell';

interface TableRowCellButtonProps extends TableRowCellProps {
  isDisabled?: boolean;
  onPress(event: SyntheticEvent): void;
}

function TableRowCellButton(props: TableRowCellButtonProps) {
  const { isDisabled = false, sx, onPress, ...otherProps } = props;

  return (
    <TableRowCell
      sx={[isDisabled ? null : pressableSx, ...(Array.isArray(sx) ? sx : [sx])]}
      {...otherProps}
      {...getPressableProps(onPress, isDisabled)}
    />
  );
}

export default TableRowCellButton;
