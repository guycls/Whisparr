import Box from '@mui/material/Box';
import React, { ReactNode } from 'react';
import Alert from 'Components/Alert';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';

interface FormProps {
  id?: string;
  children?: ReactNode;
  validationErrors: AnyObject[];
  validationWarnings: AnyObject[];
}

function Form(props: FormProps) {
  const { children, validationErrors, validationWarnings } = props;

  return (
    <div>
      {validationErrors.length || validationWarnings.length ? (
        <Box sx={{ mb: '20px' }}>
          {validationErrors.map((error, index) => {
            return (
              <Alert key={index} kind={kinds.DANGER}>
                {error.errorMessage}
              </Alert>
            );
          })}

          {validationWarnings.map((warning, index) => {
            return (
              <Alert key={index} kind={kinds.WARNING}>
                {warning.errorMessage}
              </Alert>
            );
          })}
        </Box>
      ) : null}

      {children}
    </div>
  );
}

Form.defaultProps = {
  validationErrors: [],
  validationWarnings: [],
};

export default Form;
