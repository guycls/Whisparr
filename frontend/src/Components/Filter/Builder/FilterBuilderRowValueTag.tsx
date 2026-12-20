import Box from '@mui/material/Box';
import React, { ComponentProps } from 'react';
import TagInputTag from 'Components/Form/TagInputTag';
import { kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';

interface FilterBuilderRowValueTagProps
  extends Omit<ComponentProps<typeof TagInputTag>, 'kind'> {
  isLastTag: boolean;
}

function FilterBuilderRowValueTag(props: FilterBuilderRowValueTagProps) {
  return (
    <Box sx={{ display: 'flex' }}>
      <TagInputTag kind={kinds.DEFAULT} {...props} />

      {props.isLastTag ? null : (
        <Box
          sx={{
            mx: '3px',
            color: 'var(--themeDarkColor)',
            lineHeight: '31px',
          }}
        >
          {translate('Or')}
        </Box>
      )}
    </Box>
  );
}

export default FilterBuilderRowValueTag;
