import { SxProps, Theme } from '@mui/material/styles';
import TableCell from '@mui/material/TableCell';
import TableSortLabel from '@mui/material/TableSortLabel';
import React, { Component, ReactNode } from 'react';
import { sortDirections } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';

export interface TableHeaderCellProps {
  className?: string;
  name: string;
  label?: string | (() => string) | ReactNode;
  columnLabel?: string | (() => string);
  isSortable: boolean;
  isVisible?: boolean;
  isModifiable?: boolean;
  sortKey?: string;
  fixedSortDirection?: SortDirection;
  sortDirection?: SortDirection;
  sx?: SxProps<Theme>;
  children?: ReactNode;
  onSortPress?(sortKey: string, sortDirection?: SortDirection): void;
}

class TableHeaderCell extends Component<TableHeaderCellProps> {
  static defaultProps = {
    isSortable: false,
  };

  //
  // Listeners

  onPress = () => {
    const { name, fixedSortDirection } = this.props;

    if (fixedSortDirection) {
      this.props.onSortPress?.(name, fixedSortDirection);
    } else {
      this.props.onSortPress?.(name);
    }
  };

  //
  // Render

  render() {
    const {
      className,
      sx,
      name,
      label,
      columnLabel,
      isSortable,
      isVisible,
      isModifiable,
      sortKey,
      sortDirection,
      fixedSortDirection,
      children,
      onSortPress,
      ...otherProps
    } = this.props;

    const isSorting = isSortable && sortKey === name;
    const direction =
      sortDirection === sortDirections.DESCENDING ? 'desc' : 'asc';

    return isSortable ? (
      <TableCell
        component="th"
        className={className}
        sx={sx}
        sortDirection={isSorting ? direction : false}
      >
        <TableSortLabel
          {...otherProps}
          active={isSorting}
          direction={isSorting ? direction : 'asc'}
          title={
            typeof columnLabel === 'function' ? columnLabel() : columnLabel
          }
          onClick={this.onPress}
        >
          {children}
        </TableSortLabel>
      </TableCell>
    ) : (
      <TableCell component="th" className={className} sx={sx}>
        {children}
      </TableCell>
    );
  }
}

export default TableHeaderCell;
