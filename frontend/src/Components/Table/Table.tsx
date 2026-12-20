import MuiTable from '@mui/material/Table';
import TableContainer from '@mui/material/TableContainer';
import _ from 'lodash';
import React, { ElementType, ReactNode } from 'react';
import IconButton from 'Components/Link/IconButton';
import Column from 'Components/Table/Column';
import TableOptionsModalWrapper from 'Components/Table/TableOptions/TableOptionsModalWrapper';
import { icons } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { TableOptionsChangePayload } from 'typings/Table';
import TableHeader from './TableHeader';
import TableHeaderCell, { TableHeaderCellProps } from './TableHeaderCell';
import TableSelectAllHeaderCell, {
  TableSelectAllHeaderCellProps,
} from './TableSelectAllHeaderCell';

const tableHeaderCellProps = ['sortKey', 'sortDirection'];

function getTableHeaderCellProps(props: AnyObject) {
  return _.reduce(
    tableHeaderCellProps,
    (result: AnyObject, key) => {
      if (props.hasOwnProperty(key)) {
        result[key] = props[key];
      }

      return result;
    },
    {}
  );
}

// Passed on to the table by pages with a server side table
export type SortProps = Pick<TableProps, 'onSortPress'>;

interface TableProps
  extends Partial<Pick<TableHeaderCellProps, 'sortKey' | 'sortDirection'>> {
  allSelected?: boolean;
  allUnselected?: boolean;
  onSelectAllChange?(change: InputChanged<boolean>): void;
  maxPageSize?: number;
  className?: string;
  horizontalScroll: boolean;
  minWidth?: number | string;
  selectAll: boolean;
  columns: Column[];
  optionsComponent?: ElementType;
  pageSize?: number;
  canModifyColumns?: boolean;
  children?: ReactNode;
  onSortPress?(sortKey: string, sortDirection?: SortDirection): void;
  onTableOptionChange?(payload: TableOptionsChangePayload): void;
}

function Table(props: TableProps) {
  const {
    horizontalScroll,
    minWidth,
    selectAll,
    columns,
    optionsComponent,
    pageSize,
    canModifyColumns,
    children,
    onSortPress,
    onTableOptionChange,
    ...otherProps
  } = props;

  return (
    <TableContainer
      sx={{ overflowX: horizontalScroll ? 'auto' : 'hidden', maxWidth: '100%' }}
    >
      <MuiTable size="small" sx={minWidth == null ? undefined : { minWidth }}>
        <TableHeader>
          {selectAll ? (
            <TableSelectAllHeaderCell
              {...(otherProps as TableSelectAllHeaderCellProps)}
            />
          ) : null}

          {columns.map((column) => {
            const { name, isVisible } = column;

            if (!isVisible) {
              return null;
            }

            if (
              (name === 'actions' || name === 'details') &&
              onTableOptionChange
            ) {
              return (
                <TableHeaderCell
                  key={name}
                  name={name}
                  isSortable={false}
                  {...otherProps}
                >
                  <TableOptionsModalWrapper
                    columns={columns}
                    optionsComponent={optionsComponent}
                    pageSize={pageSize}
                    canModifyColumns={canModifyColumns}
                    onTableOptionChange={onTableOptionChange}
                  >
                    <IconButton name={icons.ADVANCED_SETTINGS} />
                  </TableOptionsModalWrapper>
                </TableHeaderCell>
              );
            }

            return (
              <TableHeaderCell
                key={column.name}
                onSortPress={onSortPress}
                {...getTableHeaderCellProps(otherProps)}
                {...column}
              >
                {typeof column.label === 'function'
                  ? column.label()
                  : column.label}
              </TableHeaderCell>
            );
          })}
        </TableHeader>
        {children}
      </MuiTable>
    </TableContainer>
  );
}

Table.defaultProps = {
  horizontalScroll: true,
  selectAll: false,
};

export default Table;
