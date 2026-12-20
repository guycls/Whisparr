import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import FileBrowserModal from 'Components/FileBrowser/FileBrowserModal';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import EnhancedSelectInput from './EnhancedSelectInput';
import RootFolderSelectInputOption from './RootFolderSelectInputOption';
import RootFolderSelectInputSelectedValue from './RootFolderSelectInputSelectedValue';

interface RootFolderSelectInputProps {
  name: string;
  value?: string;
  values: AnyObject[];
  isSaving: boolean;
  saveError?: Error | null;
  includeNoChange: boolean;
  onChange(change: InputChanged): void;
  onNewRootFolderSelect(path: string): boolean;
}

interface RootFolderSelectInputState {
  isAddNewRootFolderModalOpen: boolean;
  newRootFolderPath: string;
}

class RootFolderSelectInput extends Component<
  RootFolderSelectInputProps,
  RootFolderSelectInputState
> {
  static defaultProps = {
    includeNoChange: false,
  };

  //
  // Lifecycle

  constructor(props: RootFolderSelectInputProps, context: unknown) {
    super(props, context);

    this.state = {
      isAddNewRootFolderModalOpen: false,
      newRootFolderPath: '',
    };
  }

  componentDidUpdate(prevProps: RootFolderSelectInputProps) {
    const { name, isSaving, saveError, onChange } = this.props;

    const newRootFolderPath = this.state.newRootFolderPath;

    if (prevProps.isSaving && !isSaving && !saveError && newRootFolderPath) {
      onChange({ name, value: newRootFolderPath });
      this.setState({ newRootFolderPath: '' });
    }
  }

  //
  // Listeners

  onChange = ({ name, value }: InputChanged) => {
    if (value === 'addNew') {
      this.setState({ isAddNewRootFolderModalOpen: true });
    } else {
      this.props.onChange({ name, value });
    }
  };

  onNewRootFolderSelect = ({ value }: InputChanged<string>) => {
    const added = this.props.onNewRootFolderSelect(value);

    if (added !== false) {
      this.setState({ newRootFolderPath: value });
    }
  };

  onAddRootFolderModalClose = () => {
    this.setState({ isAddNewRootFolderModalOpen: false });
  };

  //
  // Render

  render() {
    const { includeNoChange, onNewRootFolderSelect, ...otherProps } =
      this.props;

    return (
      <div>
        <EnhancedSelectInput
          {...otherProps}
          selectedValueComponent={RootFolderSelectInputSelectedValue}
          optionComponent={RootFolderSelectInputOption}
          onChange={this.onChange}
        />

        <FileBrowserModal
          isOpen={this.state.isAddNewRootFolderModalOpen}
          name="rootFolderPath"
          value=""
          onChange={this.onNewRootFolderSelect}
          onModalClose={this.onAddRootFolderModalClose}
        />
      </div>
    );
  }
}

export default RootFolderSelectInput;
