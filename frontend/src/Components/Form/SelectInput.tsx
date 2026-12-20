import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import React, { Component, FocusEvent } from 'react';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';

interface SelectInputProps {
  className?: string;
  disabledClassName?: string;
  name: string;
  value: string | number | AnyFunction;
  values: AnyObject[];
  isDisabled: boolean;
  hasError?: boolean;
  hasWarning?: boolean;
  autoFocus: boolean;
  onChange(change: InputChanged): void;
  onBlur?(event: FocusEvent<HTMLElement>): void;
}

class SelectInput extends Component<SelectInputProps> {
  static defaultProps = {
    isDisabled: false,
    autoFocus: false,
  };

  //
  // Listeners

  onChange = (event: SelectChangeEvent<SelectInputProps['value']>) => {
    this.props.onChange({
      name: this.props.name,
      value: event.target.value,
    });
  };

  //
  // Render

  render() {
    const {
      name,
      value,
      values,
      isDisabled,
      hasError,
      hasWarning,
      autoFocus,
      onBlur,
    } = this.props;

    return (
      <FormControl
        fullWidth={true}
        size="small"
        disabled={isDisabled}
        error={!!hasError}
        color={hasWarning ? 'warning' : 'primary'}
      >
        <Select
          name={name}
          value={value}
          autoFocus={autoFocus}
          onChange={this.onChange}
          onBlur={onBlur}
        >
          {values.map((option) => {
            const { key, value: optionValue } = option;

            return (
              <MenuItem key={key} value={key}>
                {typeof optionValue === 'function'
                  ? optionValue()
                  : optionValue}
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  }
}

export default SelectInput;
