import Box from '@mui/material/Box';
import React, { Component } from 'react';
import NumberInput from 'Components/Form/NumberInput';
import SelectInput from 'Components/Form/SelectInput';
import TextInput from 'Components/Form/TextInput';
import {
  IN_LAST,
  IN_NEXT,
  NOT_IN_LAST,
  NOT_IN_NEXT,
} from 'Helpers/Props/filterTypes';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import isString from 'Utilities/String/isString';
import { NAME } from './FilterBuilderRowValue';

const timeOptions = [
  { key: 'seconds', value: 'seconds' },
  { key: 'minutes', value: 'minutes' },
  { key: 'hours', value: 'hours' },
  { key: 'days', value: 'days' },
  { key: 'weeks', value: 'weeks' },
  { key: 'months', value: 'months' },
];

function isInFilter(filterType?: string) {
  return (
    filterType === IN_LAST ||
    filterType === NOT_IN_LAST ||
    filterType === IN_NEXT ||
    filterType === NOT_IN_NEXT
  );
}

interface DateFilterBuilderRowValueProps {
  filterType?: string;
  filterValue: string | AnyObject;
  onChange(change: InputChanged): void;
}

class DateFilterBuilderRowValue extends Component<DateFilterBuilderRowValueProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { filterType, filterValue, onChange } = this.props;

    if (isInFilter(filterType) && isString(filterValue)) {
      onChange({
        name: NAME,
        value: {
          time: timeOptions[0].key,
          value: null,
        },
      });
    }
  }

  componentDidUpdate(prevProps: DateFilterBuilderRowValueProps) {
    const { filterType, filterValue, onChange } = this.props;

    if (prevProps.filterType === filterType) {
      return;
    }

    if (isInFilter(filterType) && isString(filterValue)) {
      onChange({
        name: NAME,
        value: {
          time: timeOptions[0].key,
          value: null,
        },
      });

      return;
    }

    if (!isInFilter(filterType) && !isString(filterValue)) {
      onChange({
        name: NAME,
        value: '',
      });
    }
  }

  //
  // Listeners

  onValueChange = ({ value }: InputChanged) => {
    const { filterValue, onChange } = this.props;

    let newValue = value;

    if (!isString(value)) {
      newValue = {
        time: (filterValue as AnyObject).time,
        value,
      };
    }

    onChange({
      name: NAME,
      value: newValue,
    });
  };

  onTimeChange = ({ value }: InputChanged) => {
    const { filterValue, onChange } = this.props;

    onChange({
      name: NAME,
      value: {
        time: value,
        value: (filterValue as AnyObject).value,
      },
    });
  };

  //
  // Render

  render() {
    const { filterType, filterValue } = this.props;

    if (
      (isInFilter(filterType) && isString(filterValue)) ||
      (!isInFilter(filterType) && !isString(filterValue))
    ) {
      return null;
    }

    if (isInFilter(filterType)) {
      return (
        <Box sx={{ display: 'flex' }}>
          <Box sx={{ mr: '3px', flex: 1 }}>
            <NumberInput
              name={NAME}
              value={(filterValue as AnyObject).value}
              onChange={this.onValueChange}
            />
          </Box>

          <Box sx={{ ml: '3px', flex: 1 }}>
            <SelectInput
              name={NAME}
              value={(filterValue as AnyObject).time}
              values={timeOptions}
              onChange={this.onTimeChange}
            />
          </Box>
        </Box>
      );
    }

    return (
      <TextInput
        name={NAME}
        value={filterValue as string}
        type="date"
        placeholder="yyyy-mm-dd"
        onChange={this.onValueChange}
      />
    );
  }
}

export default DateFilterBuilderRowValue;
