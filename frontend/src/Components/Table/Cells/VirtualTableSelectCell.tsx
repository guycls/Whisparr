import React, { Component } from 'react';
import CheckInput from 'Components/Form/CheckInput';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { SelectedChange } from 'typings/props';
import VirtualTableRowCell from './VirtualTableRowCell';

export function virtualTableSelectCellRenderer(cellProps: AnyObject) {
  const { cellKey, rowData, columnData, ...otherProps } = cellProps;

  return (
    // eslint-disable-next-line @typescript-eslint/no-use-before-define
    <VirtualTableSelectCell
      key={cellKey}
      id={rowData.name}
      isSelected={rowData.isSelected}
      {...columnData}
      {...otherProps}
    />
  );
}

interface VirtualTableSelectCellProps {
  inputClassName?: string;
  id: number | string;
  isSelected: boolean;
  isDisabled: boolean;
  onSelectedChange(change: SelectedChange): void;
}

class VirtualTableSelectCell extends Component<VirtualTableSelectCellProps> {
  static defaultProps = {
    isSelected: false,
  };

  //
  // Listeners

  onChange = ({ value, shiftKey }: InputChanged<boolean>) => {
    const { id, onSelectedChange } = this.props;

    onSelectedChange({ id, value, shiftKey });
  };

  //
  // Render

  render() {
    const { inputClassName, id, isSelected, isDisabled, ...otherProps } =
      this.props;

    return (
      <VirtualTableRowCell sx={{ flex: '0 0 36px' }} {...otherProps}>
        <CheckInput
          className={inputClassName}
          name={id.toString()}
          value={isSelected}
          isDisabled={isDisabled}
          onChange={this.onChange}
        />
      </VirtualTableRowCell>
    );
  }
}

export default VirtualTableSelectCell;
