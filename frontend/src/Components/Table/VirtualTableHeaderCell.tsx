import Box from '@mui/material/Box';
import { SxProps, Theme } from '@mui/material/styles';
import React, { Component, ReactNode } from 'react';
import Icon from 'Components/Icon';
import Link from 'Components/Link/Link';
import { icons, sortDirections } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import { AnyObject } from 'typings/dynamic';

const headerCellSx = {
  padding: '8px',
  border: 'none !important',
  textAlign: 'left',
  fontWeight: 'bold',
  '@media (max-width: 768px)': {
    whiteSpace: 'nowrap',
  },
};

export function headerRenderer(headerProps: AnyObject) {
  const { columnData = {}, dataKey, label } = headerProps;

  return (
    // eslint-disable-next-line @typescript-eslint/no-use-before-define
    <VirtualTableHeaderCell name={dataKey} {...columnData}>
      {label}
    </VirtualTableHeaderCell>
  );
}

interface VirtualTableHeaderCellProps {
  className?: string;
  name: string;
  label?: string;
  isSortable: boolean;
  sortKey?: string;
  fixedSortDirection?: SortDirection;
  sortDirection?: SortDirection;
  children?: ReactNode;
  onSortPress?(sortKey: string, sortDirection?: SortDirection): void;
  sx?: SxProps<Theme>;
}

class VirtualTableHeaderCell extends Component<VirtualTableHeaderCellProps> {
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
      name,
      isSortable,
      sortKey,
      sortDirection,
      fixedSortDirection,
      children,
      onSortPress,
      sx,
      ...otherProps
    } = this.props;

    const isSorting = isSortable && sortKey === name;
    const sortIcon =
      sortDirection === sortDirections.ASCENDING
        ? icons.SORT_ASCENDING
        : icons.SORT_DESCENDING;

    const cellSx = [headerCellSx, ...(Array.isArray(sx) ? sx : [sx])];

    return isSortable ? (
      <Link
        component="div"
        className={className}
        onPress={this.onPress}
        {...otherProps}
        sx={cellSx}
      >
        {children}

        {isSorting && (
          <Box component="span" sx={{ ml: '10px' }}>
            <Icon name={sortIcon} />
          </Box>
        )}
      </Link>
    ) : (
      <Box className={className} {...otherProps} sx={cellSx}>
        {children}
      </Box>
    );
  }
}

export default VirtualTableHeaderCell;
