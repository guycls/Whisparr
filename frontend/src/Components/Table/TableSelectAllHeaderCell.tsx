import React from 'react';
import CheckInput from 'Components/Form/CheckInput';
import { InputChanged } from 'typings/inputs';
import TableHeaderCell from './TableHeaderCell';

function getValue(allSelected?: boolean, allUnselected?: boolean) {
  if (allSelected) {
    return true;
  } else if (allUnselected) {
    return false;
  }

  return null;
}

export interface TableSelectAllHeaderCellProps {
  allSelected?: boolean;
  allUnselected?: boolean;
  onSelectAllChange(change: InputChanged<boolean>): void;
}

function TableSelectAllHeaderCell(props: TableSelectAllHeaderCellProps) {
  const { allSelected, allUnselected, onSelectAllChange } = props;

  const value = getValue(allSelected, allUnselected);

  return (
    <TableHeaderCell sx={{ width: 30 }} name="selectAll">
      <CheckInput name="selectAll" value={value} onChange={onSelectAllChange} />
    </TableHeaderCell>
  );
}

export default TableSelectAllHeaderCell;
