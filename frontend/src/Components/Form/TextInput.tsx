import InputAdornment from '@mui/material/InputAdornment';
import { SxProps, Theme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import React, { Component, FocusEvent } from 'react';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';

interface TextInputProps {
  className?: string;
  unit?: string;
  sx?: SxProps<Theme>;
  type: string;
  readOnly: boolean;
  autoFocus: boolean;
  placeholder?: string;
  name: string;
  value: string | number | AnyObject[];
  hasError?: boolean;
  hasWarning?: boolean;
  hasButton?: boolean;
  step?: number;
  min?: number;
  max?: number;
  onChange(change: InputChanged): void;
  onFocus?(event: FocusEvent<HTMLElement>): void;
  onBlur?(event: FocusEvent<HTMLElement>): void;
  onCopy?: AnyFunction;
  onSelectionChange?(start: number | null, end: number | null): void;
}

class TextInput extends Component<TextInputProps> {
  static defaultProps = {
    type: 'text',
    readOnly: false,
    autoFocus: false,
    value: '',
  };

  _input: HTMLInputElement | null;
  _selectionStart: number | null;
  _selectionEnd: number | null;
  _selectionTimeout: void | ReturnType<typeof setTimeout> | null;
  _isMouseTarget: boolean;

  //
  // Lifecycle

  constructor(props: TextInputProps, context: unknown) {
    super(props, context);

    this._input = null;
    this._selectionStart = null;
    this._selectionEnd = null;
    this._selectionTimeout = null;
    this._isMouseTarget = false;
  }

  componentDidMount() {
    window.addEventListener('mouseup', this.onDocumentMouseUp);
  }

  componentWillUnmount() {
    window.removeEventListener('mouseup', this.onDocumentMouseUp);

    if (this._selectionTimeout) {
      this._selectionTimeout = clearTimeout(this._selectionTimeout);
    }
  }

  //
  // Control

  setInputRef = (ref: HTMLInputElement | null) => {
    this._input = ref;
  };

  selectionChange() {
    if (this._selectionTimeout) {
      this._selectionTimeout = clearTimeout(this._selectionTimeout);
    }

    this._selectionTimeout = setTimeout(() => {
      const selectionStart = this._input?.selectionStart ?? null;
      const selectionEnd = this._input?.selectionEnd ?? null;

      const selectionChanged =
        this._selectionStart !== selectionStart ||
        this._selectionEnd !== selectionEnd;

      this._selectionStart = selectionStart;
      this._selectionEnd = selectionEnd;

      if (this.props.onSelectionChange && selectionChanged) {
        this.props.onSelectionChange(selectionStart, selectionEnd);
      }
    }, 10);
  }

  //
  // Listeners

  onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, onChange } = this.props;

    const payload: InputChanged<string> = {
      name,
      value: event.target.value,
    };

    // Also return the files for a file input type.

    if (type === 'file') {
      payload.files = event.target.files;
    }

    onChange(payload);
  };

  onFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    if (this.props.onFocus) {
      this.props.onFocus(event);
    }

    this.selectionChange();
  };

  onKeyUp = () => {
    this.selectionChange();
  };

  onMouseDown = () => {
    this._isMouseTarget = true;
  };

  onMouseUp = () => {
    this.selectionChange();
  };

  onDocumentMouseUp = () => {
    if (this._isMouseTarget) {
      this.selectionChange();
    }

    this._isMouseTarget = false;
  };

  onWheel = () => {
    if (this.props.type === 'number') {
      this._input?.blur();
    }
  };

  //
  // Render

  render() {
    const {
      className,
      type,
      readOnly,
      autoFocus,
      placeholder,
      name,
      value,
      hasError,
      hasWarning,
      step,
      min,
      max,
      unit,
      sx,
      onBlur,
      onCopy,
    } = this.props;

    return (
      <TextField
        className={className}
        inputRef={this.setInputRef}
        fullWidth={true}
        size="small"
        sx={sx}
        type={type}
        slotProps={{
          input: {
            readOnly,
            endAdornment: unit ? (
              <InputAdornment position="end">{unit}</InputAdornment>
            ) : undefined,
          },
          htmlInput: {
            step,
            min,
            max,
          },
        }}
        autoFocus={autoFocus}
        placeholder={placeholder}
        name={name}
        value={value}
        error={!!hasError}
        color={hasWarning ? 'warning' : 'primary'}
        onChange={this.onChange}
        onFocus={this.onFocus}
        onBlur={onBlur}
        onCopy={onCopy}
        onCut={onCopy}
        onKeyUp={this.onKeyUp}
        onMouseDown={this.onMouseDown}
        onMouseUp={this.onMouseUp}
        onWheel={this.onWheel}
      />
    );
  }
}

export default TextInput;
