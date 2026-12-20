import Box from '@mui/material/Box';
import _ from 'lodash';
import React from 'react';
import Label from 'Components/Label';
import { AnyObject } from 'typings/dynamic';
import EnhancedSelectInputSelectedValue from './EnhancedSelectInputSelectedValue';

const truncateSx = {
  overflow: 'hidden',
  maxWidth: '100%',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

interface HintedSelectInputSelectedValueProps {
  value: number | string | (string | number)[];
  values: AnyObject[];
  hint?: string;
  isMultiSelect: boolean;
  includeHint: boolean;
}

function HintedSelectInputSelectedValue(
  props: HintedSelectInputSelectedValueProps
) {
  const { value, values, hint, isMultiSelect, includeHint, ...otherProps } =
    props;

  const valuesMap = (isMultiSelect && _.keyBy(values, 'key')) as Record<
    string,
    AnyObject
  >;

  return (
    <EnhancedSelectInputSelectedValue
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
      {...otherProps}
    >
      <Box sx={{ ...truncateSx, flex: '0 0 auto' }}>
        {isMultiSelect
          ? (value as string[]).map((key) => {
              const v = valuesMap[key];
              return <Label key={key}>{v ? v.value : key}</Label>;
            })
          : null}

        {isMultiSelect ? null : value}
      </Box>

      {hint != null && includeHint ? (
        <Box
          sx={{
            ...truncateSx,
            flex: '1 10 0',
            ml: '15px',
            color: 'var(--gray)',
            textAlign: 'right',
            fontSize: 12,
          }}
        >
          {hint}
        </Box>
      ) : null}
    </EnhancedSelectInputSelectedValue>
  );
}

HintedSelectInputSelectedValue.defaultProps = {
  isMultiSelect: false,
  includeHint: true,
};

export default HintedSelectInputSelectedValue;
