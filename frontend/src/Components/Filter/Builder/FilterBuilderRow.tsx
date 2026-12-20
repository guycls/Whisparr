import Box from '@mui/material/Box';
import React, { Component, ElementType } from 'react';
import { FilterBuilderProp } from 'App/State/AppState';
import SelectInput from 'Components/Form/SelectInput';
import IconButton from 'Components/Link/IconButton';
import {
  filterBuilderTypes,
  filterBuilderValueTypes,
  icons,
} from 'Helpers/Props';
import { AnyObject, AnyValue } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import sortByProp from 'Utilities/Array/sortByProp';
import BoolFilterBuilderRowValue from './BoolFilterBuilderRowValue';
import DateFilterBuilderRowValue from './DateFilterBuilderRowValue';
import FilterBuilderRowValueConnector from './FilterBuilderRowValueConnector';
import HistoryEventTypeFilterBuilderRowValue from './HistoryEventTypeFilterBuilderRowValue';
import IndexerFilterBuilderRowValueConnector from './IndexerFilterBuilderRowValueConnector';
import LanguageFilterBuilderRowValue from './LanguageFilterBuilderRowValue';
import ProtocolFilterBuilderRowValue from './ProtocolFilterBuilderRowValue';
import QualityFilterBuilderRowValueConnector from './QualityFilterBuilderRowValueConnector';
import QualityProfileFilterBuilderRowValue from './QualityProfileFilterBuilderRowValue';
import SeasonsMonitoredStatusFilterBuilderRowValue from './SeasonsMonitoredStatusFilterBuilderRowValue';
import SeriesFilterBuilderRowValue from './SeriesFilterBuilderRowValue';
import SeriesStatusFilterBuilderRowValue from './SeriesStatusFilterBuilderRowValue';
import SeriesTypesFilterBuilderRowValue from './SeriesTypesFilterBuilderRowValue';
import TagFilterBuilderRowValueConnector from './TagFilterBuilderRowValueConnector';

type FilterType = keyof typeof filterBuilderTypes.possibleFilterTypes;

function getselectedFilterBuilderProp(
  filterBuilderProps: AnyObject[],
  name?: string
) {
  return filterBuilderProps.find((a) => {
    return a.name === name;
  }) as FilterBuilderProp<AnyValue>;
}

function getFilterTypeOptions(
  filterBuilderProps: AnyObject[],
  filterKey?: string
) {
  const selectedFilterBuilderProp = getselectedFilterBuilderProp(
    filterBuilderProps,
    filterKey
  );

  if (!selectedFilterBuilderProp) {
    return [];
  }

  return filterBuilderTypes.possibleFilterTypes[
    selectedFilterBuilderProp.type as FilterType
  ];
}

function getDefaultFilterType(selectedFilterBuilderProp: AnyObject) {
  return filterBuilderTypes.possibleFilterTypes[
    selectedFilterBuilderProp.type as FilterType
  ][0].key;
}

function getDefaultFilterValue(selectedFilterBuilderProp: AnyObject) {
  if (selectedFilterBuilderProp.type === filterBuilderTypes.DATE) {
    return '';
  }

  return [];
}

function getRowValueConnector(
  selectedFilterBuilderProp?: AnyObject
): ElementType {
  if (!selectedFilterBuilderProp) {
    return FilterBuilderRowValueConnector;
  }

  const valueType = selectedFilterBuilderProp.valueType;

  switch (valueType) {
    case filterBuilderValueTypes.BOOL:
      return BoolFilterBuilderRowValue;

    case filterBuilderValueTypes.DATE:
      return DateFilterBuilderRowValue;

    case filterBuilderValueTypes.HISTORY_EVENT_TYPE:
      return HistoryEventTypeFilterBuilderRowValue;

    case filterBuilderValueTypes.INDEXER:
      return IndexerFilterBuilderRowValueConnector;

    case filterBuilderValueTypes.LANGUAGE:
      return LanguageFilterBuilderRowValue;

    case filterBuilderValueTypes.PROTOCOL:
      return ProtocolFilterBuilderRowValue;

    case filterBuilderValueTypes.QUALITY:
      return QualityFilterBuilderRowValueConnector;

    case filterBuilderValueTypes.QUALITY_PROFILE:
      return QualityProfileFilterBuilderRowValue;

    case filterBuilderValueTypes.SEASONS_MONITORED_STATUS:
      return SeasonsMonitoredStatusFilterBuilderRowValue;

    case filterBuilderValueTypes.SERIES:
      return SeriesFilterBuilderRowValue;

    case filterBuilderValueTypes.SERIES_STATUS:
      return SeriesStatusFilterBuilderRowValue;

    case filterBuilderValueTypes.SERIES_TYPES:
      return SeriesTypesFilterBuilderRowValue;

    case filterBuilderValueTypes.TAG:
      return TagFilterBuilderRowValueConnector;

    default:
      return FilterBuilderRowValueConnector;
  }
}

interface FilterBuilderRowProps {
  index: number;
  filterKey?: string;
  filterValue?: unknown;
  filterType?: string;
  filterCount: number;
  filterBuilderProps: AnyObject[];
  sectionItems: unknown[];
  onFilterChange(index: number, filter: AnyObject): void;
  onAddPress(index: number): void;
  onRemovePress(index: number): void;
}

class FilterBuilderRow extends Component<FilterBuilderRowProps> {
  selectedFilterBuilderProp?: AnyObject;

  //
  // Lifecycle

  constructor(props: FilterBuilderRowProps, context: unknown) {
    super(props, context);

    const { filterKey, filterBuilderProps } = props;

    if (filterKey) {
      const selectedFilterBuilderProp = filterBuilderProps.find(
        (a) => a.name === filterKey
      );
      this.selectedFilterBuilderProp = selectedFilterBuilderProp;
    }
  }

  componentDidMount() {
    const { index, filterKey, filterBuilderProps, onFilterChange } = this.props;

    if (filterKey) {
      const selectedFilterBuilderProp = filterBuilderProps.find(
        (a) => a.name === filterKey
      );
      this.selectedFilterBuilderProp = selectedFilterBuilderProp;

      return;
    }

    const selectedFilterBuilderProp = filterBuilderProps[0];

    const filter = {
      key: selectedFilterBuilderProp.name,
      value: getDefaultFilterValue(selectedFilterBuilderProp),
      type: getDefaultFilterType(selectedFilterBuilderProp),
    };

    this.selectedFilterBuilderProp = selectedFilterBuilderProp;
    onFilterChange(index, filter);
  }

  //
  // Listeners

  onFilterKeyChange = ({ value: key }: InputChanged<string>) => {
    const { index, filterBuilderProps, onFilterChange } = this.props;

    const selectedFilterBuilderProp = getselectedFilterBuilderProp(
      filterBuilderProps,
      key
    );
    const type = getDefaultFilterType(selectedFilterBuilderProp);

    const filter = {
      key,
      value: getDefaultFilterValue(selectedFilterBuilderProp),
      type,
    };

    this.selectedFilterBuilderProp = selectedFilterBuilderProp;
    onFilterChange(index, filter);
  };

  onFilterChange = ({ name, value }: InputChanged) => {
    const { index, filterKey, filterValue, filterType, onFilterChange } =
      this.props;

    const filter: AnyObject = {
      key: filterKey,
      value: filterValue,
      type: filterType,
    };

    filter[name] = value;

    onFilterChange(index, filter);
  };

  onAddPress = () => {
    const { index, onAddPress } = this.props;

    onAddPress(index);
  };

  onRemovePress = () => {
    const { index, onRemovePress } = this.props;

    onRemovePress(index);
  };

  //
  // Render

  render() {
    const {
      filterKey,
      filterType,
      filterValue,
      filterCount,
      filterBuilderProps,
      sectionItems,
    } = this.props;

    const selectedFilterBuilderProp = this.selectedFilterBuilderProp;

    const keyOptions = filterBuilderProps
      .map((availablePropFilter) => {
        const { name, label } = availablePropFilter;

        return {
          key: name,
          value: typeof label === 'function' ? label() : label,
        };
      })
      .sort(sortByProp('value'));

    const ValueComponent = getRowValueConnector(selectedFilterBuilderProp);

    return (
      <Box
        sx={{
          display: 'flex',
          mb: '5px',
          '&:hover': {
            backgroundColor: 'var(--tableRowHoverBackgroundColor)',
          },
          '@media (max-width: 768px)': {
            display: 'block',
          },
        }}
      >
        <Box
          sx={{
            flex: '0 1 200px',
            mr: '10px',
            '@media (max-width: 768px)': {
              mb: '10px',
            },
          }}
        >
          {filterKey && (
            <SelectInput
              name="key"
              value={filterKey}
              values={keyOptions}
              onChange={this.onFilterKeyChange}
            />
          )}
        </Box>

        <Box
          sx={{
            flex: '0 1 200px',
            mr: '10px',
            '@media (max-width: 768px)': {
              mb: '10px',
            },
          }}
        >
          {filterType && (
            <SelectInput
              name="type"
              value={filterType}
              values={getFilterTypeOptions(filterBuilderProps, filterKey)}
              onChange={this.onFilterChange}
            />
          )}
        </Box>

        <Box sx={{ flex: '0 1 300px', mr: '10px' }}>
          {filterValue != null && !!selectedFilterBuilderProp && (
            <ValueComponent
              filterType={filterType}
              filterValue={filterValue}
              selectedFilterBuilderProp={selectedFilterBuilderProp}
              sectionItems={sectionItems}
              onChange={this.onFilterChange}
            />
          )}
        </Box>

        <Box sx={{ display: 'flex' }}>
          <IconButton
            name={icons.SUBTRACT}
            isDisabled={filterCount === 1}
            onPress={this.onRemovePress}
          />

          <IconButton name={icons.ADD} onPress={this.onAddPress} />
        </Box>
      </Box>
    );
  }
}

export default FilterBuilderRow;
