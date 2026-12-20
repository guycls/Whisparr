import React, { Component, ComponentProps } from 'react';
import { InputChanged } from 'typings/inputs';
import TextInput from './TextInput';

function parseValue(
  props: Pick<NumberInputProps, 'isFloat' | 'min' | 'max'>,
  value: string | null
) {
  const { isFloat, min, max } = props;

  if (value == null || value === '') {
    return null;
  }

  let newValue = isFloat ? parseFloat(value) : parseInt(value);

  if (min != null && newValue != null && newValue < min) {
    newValue = min;
  } else if (max != null && newValue != null && newValue > max) {
    newValue = max;
  }

  return newValue;
}

interface NumberInputProps
  extends Omit<Partial<ComponentProps<typeof TextInput>>, 'value'> {
  name: string;
  value: number | null;
  min?: number;
  max?: number;
  isFloat: boolean;
  onChange(change: InputChanged): void;
}

interface NumberInputState {
  value: string;
  isFocused: boolean;
}

class NumberInput extends Component<NumberInputProps, NumberInputState> {
  static defaultProps = {
    value: null,
    isFloat: false,
  };

  //
  // Lifecycle

  constructor(props: NumberInputProps, context: unknown) {
    super(props, context);

    this.state = {
      value: props.value == null ? '' : props.value.toString(),
      isFocused: false,
    };
  }

  componentDidUpdate(prevProps: NumberInputProps) {
    const { value } = this.props;

    if (
      !isNaN(value as number) &&
      value !== prevProps.value &&
      !this.state.isFocused
    ) {
      this.setState({
        value: value == null ? '' : value.toString(),
      });
    }
  }

  //
  // Listeners

  onChange = ({ name, value }: InputChanged) => {
    this.setState({ value });

    this.props.onChange({
      name,
      value: parseValue(this.props, value),
    });
  };

  onFocus = () => {
    this.setState({ isFocused: true });
  };

  onBlur = () => {
    const { name, onChange } = this.props;

    const { value } = this.state;
    const parsedValue = parseValue(this.props, value);
    const stringValue = parsedValue == null ? '' : parsedValue.toString();

    if (stringValue === value) {
      this.setState({ isFocused: false });
    } else {
      this.setState({
        value: stringValue,
        isFocused: false,
      });
    }

    onChange({
      name,
      value: parsedValue,
    });
  };

  //
  // Render

  render() {
    const value = this.state.value;

    return (
      <TextInput
        {...this.props}
        type="number"
        value={value == null ? '' : value}
        onChange={this.onChange}
        onBlur={this.onBlur}
        onFocus={this.onFocus}
      />
    );
  }
}

export default NumberInput;
