import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import jdu from 'jdu';
import React, { Component, FocusEvent, SyntheticEvent } from 'react';
import { InputChanged } from 'typings/inputs';

interface AutoCompleteInputProps {
  name: string;
  value?: string;
  values: string[];
  hasError?: boolean;
  hasWarning?: boolean;
  placeholder?: string;
  onChange(change: InputChanged): void;
  onBlur?(event: FocusEvent<HTMLElement>): void;
}

class AutoCompleteInput extends Component<AutoCompleteInputProps> {
  onInputChange = (
    _event: SyntheticEvent,
    newValue: string,
    reason: string
  ) => {
    if (reason === 'reset') {
      return;
    }

    this.props.onChange({
      name: this.props.name,
      value: newValue,
    });
  };

  render() {
    const { name, value, values, hasError, hasWarning, placeholder } =
      this.props;

    return (
      <Autocomplete
        freeSolo={true}
        fullWidth={true}
        size="small"
        options={values || []}
        inputValue={value == null ? '' : String(value)}
        getOptionLabel={(option) => String(option)}
        filterOptions={(options, state) => {
          const query = jdu.replace(state.inputValue || '').toLowerCase();

          if (!query) {
            return options;
          }

          return options.filter((option) => {
            return jdu.replace(option).toLowerCase().includes(query);
          });
        }}
        onInputChange={this.onInputChange}
        onChange={(_event, option) => {
          if (option == null) {
            return;
          }

          this.props.onChange({
            name,
            value: option,
          });
        }}
        renderInput={(params) => {
          return (
            <TextField
              {...params}
              name={name}
              placeholder={placeholder}
              error={!!hasError}
              color={hasWarning ? 'warning' : 'primary'}
            />
          );
        }}
      />
    );
  }
}

export default AutoCompleteInput;
