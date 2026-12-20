import Box from '@mui/material/Box';
import React, { Component } from 'react';
import Icon from 'Components/Icon';
import { icons } from 'Helpers/Props';
import TagShape from 'Helpers/Props/Shapes/TagShape';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import FormInputButton from './FormInputButton';
import TagInput from './TagInput';

interface DeviceInputProps {
  className?: string;
  name: string;
  value: (number | string)[];
  items: TagShape[];
  selectedDevices: TagShape[];
  hasError?: boolean;
  hasWarning?: boolean;
  isFetching: boolean;
  isPopulated: boolean;
  onChange(change: InputChanged): void;
  onRefreshPress(): void;
}

class DeviceInput extends Component<DeviceInputProps> {
  onTagAdd = (device: AnyObject) => {
    const { name, value, onChange } = this.props;

    // New tags won't have an ID, only a name.
    const deviceId = device.id || device.name;

    onChange({
      name,
      value: [...value, deviceId],
    });
  };

  onTagDelete = ({ index }: { index: number }) => {
    const { name, value, onChange } = this.props;

    const newValue = value.slice();
    newValue.splice(index, 1);

    onChange({
      name,
      value: newValue,
    });
  };

  //
  // Render

  render() {
    const {
      className,
      name,
      items,
      selectedDevices,
      hasError,
      hasWarning,
      isFetching,
      onRefreshPress,
    } = this.props;

    return (
      <Box className={className} sx={{ display: 'flex' }}>
        <TagInput
          name={name}
          tags={selectedDevices}
          tagList={items}
          allowNew={true}
          minQueryLength={0}
          hasError={hasError}
          hasWarning={hasWarning}
          onTagAdd={this.onTagAdd}
          onTagDelete={this.onTagDelete}
        />

        <FormInputButton onPress={onRefreshPress}>
          <Icon name={icons.REFRESH} isSpinning={isFetching} />
        </FormInputButton>
      </Box>
    );
  }
}

export default DeviceInput;
