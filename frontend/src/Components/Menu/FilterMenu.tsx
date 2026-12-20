import Box from '@mui/material/Box';
import React, { Component, ElementType } from 'react';
import { CustomFilter, Filter } from 'App/State/AppState';
import { icons } from 'Helpers/Props';
import { Align } from 'Helpers/Props/align';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import FilterMenuContent from './FilterMenuContent';
import Menu from './Menu';
import ToolbarMenuButton from './ToolbarMenuButton';

interface FilterMenuProps {
  className?: string;
  alignMenu?: Align;
  isDisabled: boolean;
  selectedFilterKey: string | number;
  filters: Filter[];
  customFilters: CustomFilter[];
  buttonComponent: ElementType;
  filterModalConnectorComponent?: ElementType;
  filterModalConnectorComponentProps?: AnyObject;
  onFilterSelect(filterKey: string | number): void;
}

interface FilterMenuState {
  isFilterModalOpen: boolean;
}

class FilterMenu extends Component<FilterMenuProps, FilterMenuState> {
  static defaultProps = {
    isDisabled: false,
    buttonComponent: ToolbarMenuButton,
  };

  //
  // Lifecycle

  constructor(props: FilterMenuProps, context: unknown) {
    super(props, context);

    this.state = {
      isFilterModalOpen: false,
    };
  }

  //
  // Listeners

  onCustomFiltersPress = () => {
    this.setState({ isFilterModalOpen: true });
  };

  onFiltersModalClose = () => {
    this.setState({ isFilterModalOpen: false });
  };

  //
  // Render

  render() {
    const {
      className,
      isDisabled,
      selectedFilterKey,
      filters,
      customFilters,
      buttonComponent: ButtonComponent,
      filterModalConnectorComponent: FilterModalConnectorComponent,
      filterModalConnectorComponentProps,
      onFilterSelect,
      ...otherProps
    } = this.props;

    const showCustomFilters = !!FilterModalConnectorComponent;

    return (
      <Box
        sx={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          height: '100%',
          '@media (max-width: 768px)': {
            mr: '10px',
          },
        }}
      >
        <Menu className={className} openOnHover={true} {...otherProps}>
          <ButtonComponent
            iconName={icons.FILTER}
            showIndicator={selectedFilterKey !== 'all'}
            text={translate('Filter')}
            isDisabled={isDisabled}
          />

          <FilterMenuContent
            selectedFilterKey={selectedFilterKey}
            filters={filters}
            customFilters={customFilters}
            showCustomFilters={showCustomFilters}
            onFilterSelect={onFilterSelect}
            onCustomFiltersPress={this.onCustomFiltersPress}
          />
        </Menu>

        {showCustomFilters && (
          <FilterModalConnectorComponent
            {...filterModalConnectorComponentProps}
            isOpen={this.state.isFilterModalOpen}
            selectedFilterKey={selectedFilterKey}
            filters={filters}
            customFilters={customFilters}
            onFilterSelect={onFilterSelect}
            onModalClose={this.onFiltersModalClose}
          />
        )}
      </Box>
    );
  }
}

export default FilterMenu;
