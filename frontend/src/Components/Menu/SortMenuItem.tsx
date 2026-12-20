import React, { ReactNode } from 'react';
import { icons, sortDirections } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import SelectedMenuItem from './SelectedMenuItem';

interface SortMenuItemProps {
  name: string | null;
  sortKey?: string;
  sortDirection?: SortDirection;
  children: ReactNode;
  onPress(sortKey: string): void;
}

function SortMenuItem(props: SortMenuItemProps) {
  const { name, sortKey, sortDirection, ...otherProps } = props;

  const isSelected = name === sortKey;

  return (
    <SelectedMenuItem
      name={name}
      selectedIconName={
        sortDirection === sortDirections.ASCENDING
          ? icons.SORT_ASCENDING
          : icons.SORT_DESCENDING
      }
      isSelected={isSelected}
      {...otherProps}
    />
  );
}

SortMenuItem.defaultProps = {
  name: null,
};

export default SortMenuItem;
