import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import React, { Component, ElementType, SyntheticEvent } from 'react';
import { AnyObject, AnyValue } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import HintedSelectInputOption from './HintedSelectInputOption';
import HintedSelectInputSelectedValue from './HintedSelectInputSelectedValue';

function optionLabel(option: AnyValue) {
  if (option == null) {
    return '';
  }

  if (typeof option === 'string' || typeof option === 'number') {
    return String(option);
  }

  const label = option.value;

  if (typeof label === 'function') {
    return label();
  }

  if (label == null) {
    return String(option.key ?? '');
  }

  return String(label);
}

interface EnhancedSelectInputProps {
  className?: string;
  disabledClassName?: string;
  name: string;
  value?: string | number | (string | number)[];
  values: AnyObject[];
  isDisabled: boolean;
  isFetching: boolean;
  isEditable: boolean;
  hasError?: boolean;
  hasWarning?: boolean;
  valueOptions: AnyObject;
  selectedValueOptions: AnyObject;
  selectedValueComponent:
    | string
    | ((payload?: AnyObject) => void)
    | ElementType;
  optionComponent: ElementType;
  onOpen?(): void;
  onChange(change: InputChanged): void;
}

class EnhancedSelectInput extends Component<EnhancedSelectInputProps> {
  static defaultProps = {
    isDisabled: false,
    isFetching: false,
    isEditable: false,
    valueOptions: {},
    selectedValueOptions: {},
    selectedValueComponent: HintedSelectInputSelectedValue,
    optionComponent: HintedSelectInputOption,
  };

  onOpen = () => {
    if (this.props.onOpen) {
      this.props.onOpen();
    }
  };

  // An option, its text, or a list of them when more than one can be selected
  onChange = (_event: SyntheticEvent, nextValue: AnyValue) => {
    const { name, value, onChange } = this.props;

    if (Array.isArray(value)) {
      onChange({
        name,
        value: (nextValue || []).map((option: AnyObject) => {
          return option && option.key !== undefined ? option.key : option;
        }),
      });

      return;
    }

    if (nextValue && typeof nextValue === 'object') {
      onChange({
        name,
        value: nextValue.key,
      });

      return;
    }

    onChange({
      name,
      value: nextValue,
    });
  };

  getSelected(
    options: AnyObject[],
    value: unknown,
    isEditable: boolean
  ): AnyValue {
    if (Array.isArray(value)) {
      return value.map((key) => {
        return (
          options.find((option: AnyObject) => option.key === key) || {
            key,
            value: key,
          }
        );
      });
    }

    const match = options.find((option: AnyObject) => option.key === value);

    if (match) {
      return match;
    }

    if (isEditable && value !== '' && value != null) {
      return value;
    }

    return null;
  }

  render() {
    const {
      className,
      name,
      value,
      values,
      isDisabled,
      isEditable,
      isFetching,
      hasError,
      hasWarning,
      valueOptions,
      optionComponent: OptionComponent,
    } = this.props;

    const options = values || [];
    const isMultiSelect = Array.isArray(value);
    const selected = this.getSelected(options, value, isEditable);

    return (
      <Autocomplete
        className={className}
        multiple={isMultiSelect}
        freeSolo={isEditable}
        disableCloseOnSelect={isMultiSelect}
        options={options}
        value={selected}
        disabled={isDisabled}
        loading={isFetching}
        size="small"
        fullWidth={true}
        getOptionLabel={optionLabel}
        isOptionEqualToValue={(option: AnyValue, selectedOption: AnyValue) => {
          if (
            !option ||
            !selectedOption ||
            typeof selectedOption !== 'object'
          ) {
            return option === selectedOption;
          }

          return option.key === selectedOption.key;
        }}
        getOptionDisabled={(option) => {
          const parentSelected =
            option.parentKey !== undefined &&
            isMultiSelect &&
            (value as AnyValue[]).includes(option.parentKey);

          return !!option.isDisabled || parentSelected;
        }}
        onOpen={this.onOpen}
        onChange={this.onChange}
        onInputChange={(_event, newValue, reason) => {
          if (isEditable && reason === 'input') {
            this.props.onChange({
              name,
              value: newValue,
            });
          }
        }}
        renderOption={(optionProps, option, state) => {
          const parentSelected =
            option.parentKey !== undefined &&
            isMultiSelect &&
            (value as AnyValue[]).includes(option.parentKey);

          return (
            <li {...optionProps} key={option.key}>
              <div style={{ pointerEvents: 'none', width: '100%' }}>
                <OptionComponent
                  {...valueOptions}
                  {...option}
                  id={option.key}
                  depth={option.parentKey !== undefined ? 1 : 0}
                  isSelected={state.selected}
                  isDisabled={!!option.isDisabled || parentSelected}
                  isMultiSelect={isMultiSelect}
                  isMobile={false}
                  onSelect={() => {
                    // Autocomplete handles the press on the list item
                  }}
                >
                  {typeof option.value === 'function'
                    ? option.value()
                    : option.value}
                </OptionComponent>
              </div>
            </li>
          );
        }}
        renderInput={(params) => {
          return (
            <TextField
              {...params}
              name={name}
              error={!!hasError}
              color={hasWarning ? 'warning' : 'primary'}
            />
          );
        }}
      />
    );
  }
}

export default EnhancedSelectInput;
