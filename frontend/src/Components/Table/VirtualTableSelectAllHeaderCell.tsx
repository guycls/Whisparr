import React from 'react';
import CheckInput from 'Components/Form/CheckInput';
import VirtualTableHeaderCell from './VirtualTableHeaderCell';

function getValue(allSelected: boolean, allUnselected: boolean) {
  if (allSelected) {
    return true;
  } else if (allUnselected) {
    return false;
  }

  return null;
}

interface VirtualTableSelectAllHeaderCellProps {
  allSelected: boolean;
  allUnselected: boolean;
  onSelectAllChange(change: { value: boolean }): void;
}

function VirtualTableSelectAllHeaderCell(
  props: VirtualTableSelectAllHeaderCellProps
) {
  const { allSelected, allUnselected, onSelectAllChange } = props;

  const value = getValue(allSelected, allUnselected);

  return (
    <VirtualTableHeaderCell sx={{ flex: '0 0 36px' }} name="selectAll">
      <CheckInput name="selectAll" value={value} onChange={onSelectAllChange} />
    </VirtualTableHeaderCell>
  );
}

export default VirtualTableSelectAllHeaderCell;
