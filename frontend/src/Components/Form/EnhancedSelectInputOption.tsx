import Box from '@mui/material/Box';
import React, { Component, ReactNode, SyntheticEvent } from 'react';
import Icon from 'Components/Icon';
import Link from 'Components/Link/Link';
import { icons } from 'Helpers/Props';
import CheckInput from './CheckInput';

interface EnhancedSelectInputOptionProps {
  className?: string;
  id?: string | number;
  depth: number;
  isSelected?: boolean;
  isDisabled: boolean;
  isHidden: boolean;
  isMultiSelect: boolean;
  isMobile: boolean;
  children: ReactNode;
  onSelect?(id: string | number): void;
}

class EnhancedSelectInputOption extends Component<EnhancedSelectInputOptionProps> {
  static defaultProps = {
    depth: 0,
    isDisabled: false,
    isHidden: false,
    isMultiSelect: false,
  };

  //
  // Listeners

  onPress = (e: SyntheticEvent) => {
    e.preventDefault();

    const { id, onSelect } = this.props;

    onSelect?.(id as string | number);
  };

  onCheckPress = () => {
    // CheckInput requires a handler. Swallow the change event because onPress will already handle it via event propagation.
  };

  //
  // Render

  render() {
    const {
      className,
      id,
      depth,
      isSelected,
      isDisabled,
      isHidden,
      isMultiSelect,
      isMobile,
      children,
    } = this.props;

    const selected = isSelected && !isMultiSelect;

    return (
      <Link
        className={className}
        component="div"
        isDisabled={isDisabled}
        sx={{
          display: isHidden ? 'none' : 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '5px 10px',
          width: '100%',
          minWidth: 0,
          borderRadius: 0,
          textTransform: 'none',
          fontWeight: 'normal',
          color: 'inherit',
          cursor: isDisabled ? 'not-allowed' : 'default',
          backgroundColor: selected
            ? isMobile
              ? 'inherit'
              : 'var(--inputSelectedBackgroundColor)'
            : isDisabled && !isMultiSelect
            ? '#aaa'
            : undefined,
          height: isMobile ? 50 : undefined,
          borderBottom: isMobile ? '1px solid var(--borderColor)' : undefined,
          '&:last-child': isMobile ? { border: 'none' } : undefined,
          '&:hover': {
            backgroundColor:
              selected && !isMobile
                ? 'var(--inputSelectedBackgroundColor)'
                : isMobile
                ? 'unset'
                : 'var(--inputHoverBackgroundColor)',
          },
        }}
        onPress={this.onPress}
      >
        {depth !== 0 && <div style={{ width: `${depth * 20}px` }} />}

        {isMultiSelect && (
          <Box sx={{ flex: '0 0 0' }}>
            <CheckInput
              name={`select-${id}`}
              value={isSelected}
              isDisabled={isDisabled}
              onChange={this.onCheckPress}
            />
          </Box>
        )}

        {children}

        {isMobile && (
          <Box
            sx={{
              color: selected ? 'var(--primaryColor)' : undefined,
            }}
          >
            <Icon
              name={isSelected ? icons.CHECK_CIRCLE : icons.CIRCLE_OUTLINE}
            />
          </Box>
        )}
      </Link>
    );
  }
}

export default EnhancedSelectInputOption;
