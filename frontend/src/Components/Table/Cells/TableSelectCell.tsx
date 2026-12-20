import React, { Component } from 'react';
import CheckInput from 'Components/Form/CheckInput';
import { InputChanged } from 'typings/inputs';
import { SelectedChange } from 'typings/props';
import TableRowCell from './TableRowCell';

interface TableSelectCellProps {
  className?: string;
  id: number | string;
  isSelected: boolean;
  onSelectedChange(change: SelectedChange): void;
}

class TableSelectCell extends Component<TableSelectCellProps> {
  static defaultProps = {
    isSelected: false,
  };

  //
  // Lifecycle

  componentDidMount() {
    const { id, isSelected, onSelectedChange } = this.props;

    onSelectedChange({ id, value: isSelected });
  }

  componentWillUnmount() {
    const { id, onSelectedChange } = this.props;

    onSelectedChange({ id, value: null });
  }

  //
  // Listeners

  onChange = ({ value, shiftKey }: InputChanged<boolean>) => {
    const { id, onSelectedChange } = this.props;

    onSelectedChange({ id, value, shiftKey });
  };

  //
  // Render

  render() {
    const { className, id, isSelected, ...otherProps } = this.props;

    return (
      <TableRowCell className={className} sx={{ width: 30 }}>
        <CheckInput
          name={id.toString()}
          value={isSelected}
          {...otherProps}
          onChange={this.onChange}
        />
      </TableRowCell>
    );
  }
}

export default TableSelectCell;
