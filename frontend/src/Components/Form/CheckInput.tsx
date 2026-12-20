import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import React, { Component } from 'react';
import { kinds } from 'Helpers/Props';
import { Kind } from 'Helpers/Props/kinds';
import { kindToColor } from 'Helpers/Props/muiKind';
import { InputChanged } from 'typings/inputs';

interface CheckInputProps {
  className?: string;
  containerClassName?: string;
  name: string;
  checkedValue: boolean;
  uncheckedValue: boolean;
  value?: string | boolean | null;
  helpText?: string;
  helpTextWarning?: string;
  isDisabled?: boolean;
  kind: Kind;
  onChange(change: InputChanged): void;
}

class CheckInput extends Component<CheckInputProps> {
  static defaultProps = {
    checkedValue: true,
    uncheckedValue: false,
    kind: kinds.PRIMARY,
  };

  //
  // Listeners

  onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (this.props.isDisabled) {
      return;
    }

    const { name, checkedValue, uncheckedValue } = this.props;

    this.props.onChange({
      name,
      value: event.target.checked ? checkedValue : uncheckedValue,
      shiftKey: (event.nativeEvent as MouseEvent).shiftKey,
    });
  };

  //
  // Render

  render() {
    const {
      name,
      value,
      checkedValue,
      uncheckedValue,
      helpText,
      helpTextWarning,
      isDisabled,
      kind,
    } = this.props;

    const isChecked = value === checkedValue;
    const isUnchecked = value === uncheckedValue;
    const isIndeterminate = !isChecked && !isUnchecked;

    return (
      <div>
        <FormControlLabel
          control={
            <Checkbox
              name={name}
              checked={isChecked}
              indeterminate={isIndeterminate}
              disabled={isDisabled}
              color={
                kindToColor(kind) === 'inherit'
                  ? 'primary'
                  : (kindToColor(kind) as 'primary')
              }
              onChange={this.onChange}
            />
          }
          label={helpText || helpTextWarning || ''}
        />
        {helpTextWarning && !helpText && (
          <FormHelperText>{helpTextWarning}</FormHelperText>
        )}
      </div>
    );
  }
}

export default CheckInput;
