import Stack from '@mui/material/Stack';
import React, { Component } from 'react';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import KeyValueListInputItem, { KeyValue } from './KeyValueListInputItem';

interface KeyValueListInputProps {
  className?: string;
  name: string;
  value: AnyObject[];
  hasError?: boolean;
  hasWarning?: boolean;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  onChange(change: InputChanged): void;
}

interface KeyValueListInputState {
  isFocused: boolean;
}

class KeyValueListInput extends Component<
  KeyValueListInputProps,
  KeyValueListInputState
> {
  static defaultProps = {
    value: [],
  };

  //
  // Lifecycle

  constructor(props: KeyValueListInputProps, context: unknown) {
    super(props, context);

    this.state = {
      isFocused: false,
    };
  }

  //
  // Listeners

  onItemChange = (index: number, itemValue: KeyValue) => {
    const { name, value, onChange } = this.props;

    const newValue = [...value];

    if (index == null) {
      newValue.push(itemValue);
    } else {
      newValue.splice(index, 1, itemValue);
    }

    onChange({
      name,
      value: newValue,
    });
  };

  onRemoveItem = (index: number) => {
    const { name, value, onChange } = this.props;

    const newValue = [...value];
    newValue.splice(index, 1);

    onChange({
      name,
      value: newValue,
    });
  };

  onFocus = () => {
    this.setState({
      isFocused: true,
    });
  };

  onBlur = () => {
    this.setState({
      isFocused: false,
    });

    const { name, value, onChange } = this.props;

    const newValue = value.reduce((acc, v) => {
      if (v.key || v.value) {
        acc.push(v);
      }

      return acc;
    }, [] as AnyObject[]);

    if (newValue.length !== value.length) {
      onChange({
        name,
        value: newValue,
      });
    }
  };

  //
  // Render

  render() {
    const { className, value, keyPlaceholder, valuePlaceholder } = this.props;

    return (
      <Stack className={className} spacing={0.5}>
        {[...value, { key: '', value: '' }].map((v, index) => {
          return (
            <KeyValueListInputItem
              key={index}
              index={index}
              keyValue={v.key}
              value={v.value}
              keyPlaceholder={keyPlaceholder}
              valuePlaceholder={valuePlaceholder}
              isNew={index === value.length}
              onChange={this.onItemChange}
              onRemove={this.onRemoveItem}
              onFocus={this.onFocus}
              onBlur={this.onBlur}
            />
          );
        })}
      </Stack>
    );
  }
}

export default KeyValueListInput;
