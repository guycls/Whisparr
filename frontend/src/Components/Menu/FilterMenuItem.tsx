import React, { Component, ReactNode } from 'react';
import SelectedMenuItem from './SelectedMenuItem';

interface FilterMenuItemProps {
  filterKey: string | number;
  selectedFilterKey: string | number;
  children: ReactNode;
  onPress(filterKey: string | number): void;
}

class FilterMenuItem extends Component<FilterMenuItemProps> {
  //
  // Listeners

  onPress = () => {
    const { filterKey, onPress } = this.props;

    onPress(filterKey);
  };

  //
  // Render

  render() {
    const { filterKey, selectedFilterKey, ...otherProps } = this.props;

    return (
      <SelectedMenuItem
        isSelected={filterKey === selectedFilterKey}
        {...otherProps}
        onPress={this.onPress}
      />
    );
  }
}

export default FilterMenuItem;
