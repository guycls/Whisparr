import FormHelperText from '@mui/material/FormHelperText';
import React from 'react';
import Icon from 'Components/Icon';
import Link from 'Components/Link/Link';
import { icons } from 'Helpers/Props';

interface FormInputHelpTextProps {
  className?: string;
  text: string;
  link?: string;
  tooltip?: string;
  isError: boolean;
  isWarning: boolean;
  isCheckInput: boolean;
}

function FormInputHelpText(props: FormInputHelpTextProps) {
  const { text, link, tooltip, isError, isWarning } = props;

  return (
    <FormHelperText error={isError || isWarning}>
      {text}
      {link ? (
        <Link to={link} title={tooltip}>
          <Icon name={icons.EXTERNAL_LINK} />
        </Link>
      ) : null}
      {!link && tooltip ? <Icon name={icons.INFO} title={tooltip} /> : null}
    </FormHelperText>
  );
}

FormInputHelpText.defaultProps = {
  isError: false,
  isWarning: false,
  isCheckInput: false,
};

export default FormInputHelpText;
