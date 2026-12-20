import Box from '@mui/material/Box';
import React, { Component } from 'react';
import IconButton from 'Components/Link/IconButton';
import { icons } from 'Helpers/Props';
import { InputChanged } from 'typings/inputs';
import TextInput from './TextInput';

export interface KeyValue {
  key: string;
  value: string | number;
}

interface KeyValueListInputItemProps {
  index: number;
  keyValue: string;
  value: string | number;
  keyPlaceholder: string;
  valuePlaceholder: string;
  isNew: boolean;
  onChange(index: number, itemValue: KeyValue): void;
  onRemove(index: number): void;
  onFocus(): void;
  onBlur(): void;
}

class KeyValueListInputItem extends Component<KeyValueListInputItemProps> {
  static defaultProps = {
    keyPlaceholder: 'Key',
    valuePlaceholder: 'Value',
  };

  //
  // Listeners

  onKeyChange = ({ value: keyValue }: InputChanged<string>) => {
    const { index, value, onChange } = this.props;

    onChange(index, { key: keyValue, value });
  };

  onValueChange = ({ value }: InputChanged<string>) => {
    // TODO: Validate here or validate at a lower level component

    const { index, keyValue, onChange } = this.props;

    onChange(index, { key: keyValue, value });
  };

  onRemovePress = () => {
    const { index, onRemove } = this.props;

    onRemove(index);
  };

  onFocus = () => {
    this.props.onFocus();
  };

  onBlur = () => {
    this.props.onBlur();
  };

  //
  // Render

  render() {
    const { keyValue, value, keyPlaceholder, valuePlaceholder, isNew } =
      this.props;

    return (
      <Box
        sx={{
          display: 'flex',
          mb: '3px',
          borderBottom: '1px solid var(--inputBorderColor)',
          '&:last-child': {
            mb: 0,
          },
        }}
      >
        <Box sx={{ flex: '6 0 0' }}>
          <TextInput
            name="key"
            value={keyValue}
            placeholder={keyPlaceholder}
            onChange={this.onKeyChange}
            onFocus={this.onFocus}
            onBlur={this.onBlur}
          />
        </Box>

        <Box sx={{ flex: '1 0 0', minWidth: 40 }}>
          <TextInput
            name="value"
            value={value}
            placeholder={valuePlaceholder}
            onChange={this.onValueChange}
            onFocus={this.onFocus}
            onBlur={this.onBlur}
          />
        </Box>

        <Box sx={{ flex: '0 0 22px' }}>
          {isNew ? null : (
            <IconButton
              name={icons.REMOVE}
              tabIndex={-1}
              onPress={this.onRemovePress}
            />
          )}
        </Box>
      </Box>
    );
  }
}

export default KeyValueListInputItem;
