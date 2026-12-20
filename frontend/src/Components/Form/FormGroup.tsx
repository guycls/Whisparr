import Stack from '@mui/material/Stack';
import { SxProps, Theme } from '@mui/material/styles';
import React, { ReactElement, ReactNode } from 'react';
import { map } from 'Helpers/elementChildren';
import { sizes } from 'Helpers/Props';
import { formGroupMaxWidth } from 'Helpers/Props/muiKind';
import { Size } from 'Helpers/Props/sizes';

interface FormGroupProps {
  className?: string;
  children: ReactNode;
  size: Size;
  advancedSettings: boolean;
  isAdvanced: boolean;
  sx?: SxProps<Theme>;
}

function FormGroup(props: FormGroupProps) {
  const {
    className,
    children,
    size,
    advancedSettings,
    isAdvanced,
    sx,
    ...otherProps
  } = props;

  if (!advancedSettings && isAdvanced) {
    return null;
  }

  const childProps = isAdvanced ? { isAdvanced } : {};

  return (
    <Stack
      className={className}
      direction={{ xs: 'column', lg: 'row' }}
      spacing={1}
      sx={{
        mb: 2.5,
        maxWidth: formGroupMaxWidth(size),
        ...(sx && typeof sx === 'object' && !Array.isArray(sx) ? sx : null),
      }}
      {...otherProps}
    >
      {map(children, (child: ReactElement) => {
        return React.cloneElement(child, childProps);
      })}
    </Stack>
  );
}

FormGroup.defaultProps = {
  size: sizes.SMALL,
  advancedSettings: false,
  isAdvanced: false,
};

export default FormGroup;
