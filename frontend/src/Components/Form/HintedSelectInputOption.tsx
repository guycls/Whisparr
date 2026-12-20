import Box from '@mui/material/Box';
import React, { ReactNode } from 'react';
import EnhancedSelectInputOption from './EnhancedSelectInputOption';

interface HintedSelectInputOptionProps {
  id: string | number;
  value: string;
  hint?: ReactNode;
  depth?: number;
  isSelected: boolean;
  isDisabled: boolean;
  isMultiSelect: boolean;
  isMobile: boolean;
  isHidden: boolean;
  onSelect?(id: string | number): void;
}

function HintedSelectInputOption(props: HintedSelectInputOptionProps) {
  const {
    id,
    value,
    hint,
    depth,
    isSelected,
    isDisabled,
    isMultiSelect,
    isMobile,
    ...otherProps
  } = props;

  return (
    <EnhancedSelectInputOption
      id={id}
      depth={depth}
      isSelected={isSelected}
      isDisabled={isDisabled}
      isHidden={isDisabled}
      isMultiSelect={isMultiSelect}
      isMobile={isMobile}
      {...(otherProps as Omit<typeof otherProps, 'isHidden'>)}
    >
      <Box
        sx={{
          display: isMobile ? 'block' : 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flex: '1 0 0',
          minWidth: 0,
        }}
      >
        <div>{value}</div>

        {hint != null && (
          <Box
            sx={{
              overflow: 'hidden',
              maxWidth: '100%',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              ml: isMobile ? 0 : '15px',
              color: 'var(--darkGray)',
              fontSize: 12,
            }}
          >
            {hint}
          </Box>
        )}
      </Box>
    </EnhancedSelectInputOption>
  );
}

HintedSelectInputOption.defaultProps = {
  isDisabled: false,
  isHidden: false,
  isMultiSelect: false,
};

export default HintedSelectInputOption;
