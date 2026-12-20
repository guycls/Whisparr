import { SxProps, Theme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import React, { Component, FocusEvent } from 'react';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';

interface TextAreaProps {
  className?: string;
  sx?: SxProps<Theme>;
  readOnly: boolean;
  autoFocus: boolean;
  placeholder?: string;
  name: string;
  value: string | number | AnyObject[];
  hasError?: boolean;
  hasWarning?: boolean;
  onChange(change: InputChanged): void;
  onFocus?(event: FocusEvent<HTMLElement>): void;
  onBlur?(event: FocusEvent<HTMLElement>): void;
  onSelectionChange?(start: number | null, end: number | null): void;
  type: string;
}

class TextArea extends Component<TextAreaProps> {
  static defaultProps = {
    type: 'text',
    readOnly: false,
    autoFocus: false,
    value: '',
  };

  _input: HTMLTextAreaElement | null;
  _selectionStart: number | null;
  _selectionEnd: number | null;
  _selectionTimeout: void | ReturnType<typeof setTimeout> | null;
  _isMouseTarget: boolean;

  //
  // Lifecycle

  constructor(props: TextAreaProps, context: unknown) {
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

  setInputRef = (ref: HTMLTextAreaElement | null) => {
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
    const { name, onChange } = this.props;

    const payload = {
      name,
      value: event.target.value,
    };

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

  //
  // Render

  render() {
    const {
      className,
      readOnly,
      autoFocus,
      placeholder,
      name,
      value,
      hasError,
      hasWarning,
      sx,
      onBlur,
    } = this.props;

    return (
      <TextField
        className={className}
        inputRef={this.setInputRef}
        fullWidth={true}
        multiline={true}
        sx={sx}
        minRows={3}
        size="small"
        slotProps={{
          input: {
            readOnly,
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
        onKeyUp={this.onKeyUp}
        onMouseDown={this.onMouseDown}
        onMouseUp={this.onMouseUp}
      />
    );
  }
}

export default TextArea;
