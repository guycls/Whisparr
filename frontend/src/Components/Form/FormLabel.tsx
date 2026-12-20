import Typography from '@mui/material/Typography';
import React, { ReactNode } from 'react';
import { sizes } from 'Helpers/Props';
import { Size } from 'Helpers/Props/sizes';

interface FormLabelProps {
  children: ReactNode | string;
  className?: string;
  errorClassName?: string;
  size: Size;
  name?: string;
  hasError?: boolean;
  isAdvanced: boolean;
}

function FormLabel(props: FormLabelProps) {
  const { children, className, size, name, hasError, isAdvanced } = props;

  const minWidth = size === sizes.SMALL ? 150 : 250;

  return (
    <Typography
      className={className}
      component="label"
      htmlFor={name}
      variant="body2"
      color={hasError ? 'error' : 'text.primary'}
      sx={{
        display: 'block',
        minWidth: { lg: minWidth },
        mr: 2,
        pt: '9px',
        fontWeight: 500,
        fontStyle: isAdvanced ? 'italic' : 'normal',
      }}
    >
      {children}
    </Typography>
  );
}

FormLabel.defaultProps = {
  isAdvanced: false,
  size: sizes.LARGE,
};

export default FormLabel;
