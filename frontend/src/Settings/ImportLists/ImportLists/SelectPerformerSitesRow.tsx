import React, { useCallback } from 'react';
import Icon from 'Components/Icon';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import TableSelectCell from 'Components/Table/Cells/TableSelectCell';
import TableRowButton from 'Components/Table/TableRowButton';
import { icons } from 'Helpers/Props';
import { SelectStateInputProps } from 'typings/props';

interface SelectPerformerSitesRowProps {
  id: number;
  title: string;
  sceneCount: number;
  exists: boolean;
  isSelected?: boolean;
  onSelectedChange(change: SelectStateInputProps): void;
}

function SelectPerformerSitesRow(props: SelectPerformerSitesRowProps) {
  const { id, title, sceneCount, exists, isSelected, onSelectedChange } = props;

  const onPress = useCallback(() => {
    onSelectedChange({ id, value: !isSelected });
  }, [id, isSelected, onSelectedChange]);

  return (
    <TableRowButton onPress={onPress}>
      <TableSelectCell
        id={id}
        isSelected={isSelected}
        onSelectedChange={onSelectedChange}
      />

      <TableRowCell>{title}</TableRowCell>

      <TableRowCell>{sceneCount}</TableRowCell>

      <TableRowCell>
        {exists ? (
          <Icon name={icons.CHECK} kind="success" title="In Library" />
        ) : null}
      </TableRowCell>
    </TableRowButton>
  );
}

export default SelectPerformerSitesRow;
