import Box from '@mui/material/Box';
import { maxBy } from 'lodash';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import { CustomFilter, PropertyFilter } from 'App/State/AppState';
import FormInputGroup from 'Components/Form/FormInputGroup';
import Button from 'Components/Link/Button';
import SpinnerErrorButton from 'Components/Link/SpinnerErrorButton';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { inputTypes } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';
import FilterBuilderRow from './FilterBuilderRow';

interface FilterBuilderModalContentProps {
  id?: number | null;
  label: string;
  customFilterType: string;
  sectionItems: unknown[];
  filters: PropertyFilter[];
  filterBuilderProps: AnyObject[];
  customFilters: CustomFilter[];
  isSaving: boolean;
  saveError?: Error | null;
  dispatchDeleteCustomFilter(payload?: AnyObject): void;
  onSaveCustomFilterPress(payload: {
    id?: number | null;
    type: string;
    label: string;
    filters: Partial<PropertyFilter>[];
  }): void;
  dispatchSetFilter(payload: { selectedFilterKey: number }): void;
  onCancelPress(): void;
  onModalClose(): void;
}

interface FilterBuilderModalContentState {
  label: string;
  filters: Partial<PropertyFilter>[];
  labelErrors: AnyObject[];
}

class FilterBuilderModalContent extends Component<
  FilterBuilderModalContentProps,
  FilterBuilderModalContentState
> {
  //
  // Lifecycle

  constructor(props: FilterBuilderModalContentProps, context: unknown) {
    super(props, context);

    const filters: Partial<PropertyFilter>[] = [...props.filters];

    // Push an empty filter if there aren't any filters. FilterBuilderRow
    // will handle initializing the filter.

    if (!filters.length) {
      filters.push({});
    }

    this.state = {
      label: props.label,
      filters,
      labelErrors: [],
    };
  }

  componentDidUpdate(prevProps: FilterBuilderModalContentProps) {
    const {
      id,
      customFilters,
      isSaving,
      saveError,
      dispatchSetFilter,
      onModalClose,
    } = this.props;

    if (prevProps.isSaving && !isSaving && !saveError) {
      if (id) {
        dispatchSetFilter({ selectedFilterKey: id });
      } else {
        const last = maxBy(customFilters, 'id') as CustomFilter;
        dispatchSetFilter({ selectedFilterKey: last.id });
      }

      onModalClose();
    }
  }

  //
  // Listeners

  onLabelChange = ({ value }: InputChanged<string>) => {
    this.setState({ label: value });
  };

  onFilterChange = (index: number, filter: AnyObject) => {
    const filters = [...this.state.filters];
    filters.splice(index, 1, filter);

    this.setState({
      filters,
    });
  };

  onAddFilterPress = () => {
    const filters = [...this.state.filters];
    filters.push({});

    this.setState({
      filters,
    });
  };

  onRemoveFilterPress = (index: number) => {
    const filters = [...this.state.filters];
    filters.splice(index, 1);

    this.setState({
      filters,
    });
  };

  onSaveFilterPress = () => {
    const { id, customFilterType, onSaveCustomFilterPress } = this.props;

    const { label, filters } = this.state;

    if (!label) {
      this.setState({
        labelErrors: [
          {
            message: translate('LabelIsRequired'),
          },
        ],
      });

      return;
    }

    onSaveCustomFilterPress({
      id,
      type: customFilterType,
      label,
      filters,
    });
  };

  //
  // Render

  render() {
    const {
      sectionItems,
      filterBuilderProps,
      isSaving,
      saveError,
      onCancelPress,
      onModalClose,
    } = this.props;

    const { label, filters, labelErrors } = this.state;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('CustomFilter')}</ModalHeader>

        <ModalBody>
          <Box sx={{ mb: '20px' }}>
            <Box sx={{ mb: '5px', fontWeight: 'bold' }}>
              {translate('Label')}
            </Box>

            <Box sx={{ width: 300 }}>
              <FormInputGroup
                name="label"
                value={label}
                type={inputTypes.TEXT}
                errors={labelErrors}
                onChange={this.onLabelChange}
              />
            </Box>
          </Box>

          <Box sx={{ mb: '5px', fontWeight: 'bold' }}>
            {translate('Filters')}
          </Box>

          <Box sx={{ mb: '100px' }}>
            {filters.map((filter, index) => {
              return (
                <FilterBuilderRow
                  key={`${filter.key}-${index}`}
                  index={index}
                  sectionItems={sectionItems}
                  filterBuilderProps={filterBuilderProps}
                  filterKey={filter.key}
                  filterValue={filter.value}
                  filterType={filter.type}
                  filterCount={filters.length}
                  onAddPress={this.onAddFilterPress}
                  onRemovePress={this.onRemoveFilterPress}
                  onFilterChange={this.onFilterChange}
                />
              );
            })}
          </Box>
        </ModalBody>

        <ModalFooter>
          <Button onPress={onCancelPress}>{translate('Cancel')}</Button>

          <SpinnerErrorButton
            isSpinning={isSaving}
            error={saveError}
            onPress={this.onSaveFilterPress}
          >
            {translate('Save')}
          </SpinnerErrorButton>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default FilterBuilderModalContent;
