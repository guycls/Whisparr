import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React from 'react';
import TextInput from 'Components/Form/TextInput';
import Quality from 'Quality/Quality';
import { InputChanged } from 'typings/inputs';

const sxQualityDefinition = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  my: theme.spacing(0.625),
  mx: 0,
  pt: theme.spacing(0.625),
  borderTop: `1px solid ${theme.palette.divider}`,
  '&:first-of-type': {
    borderTop: 'none',
  },
  [theme.breakpoints.down('md')]: {
    flexWrap: 'wrap',
    borderTop: 'none',
  },
});

const sxQuality = (theme: Theme) => ({
  flex: '0 1 250px',
  pr: theme.spacing(2.5),
  [theme.breakpoints.down('md')]: {
    flexBasis: '100%',
    fontWeight: 'bold',
  },
});

const sxTitle = (theme: Theme) => ({
  flex: '0 1 250px',
  pr: theme.spacing(2.5),
});

interface QualityDefinitionProps {
  id: number;
  quality: Quality;
  title: string;
  onTitleChange(change: InputChanged<string>): void;
}

function QualityDefinition(props: QualityDefinitionProps) {
  const { id, quality, title, onTitleChange } = props;

  return (
    <Box sx={sxQualityDefinition}>
      <Box sx={sxQuality}>{quality.name}</Box>

      <Box sx={sxTitle}>
        <TextInput
          name={`${id}.${title}`}
          value={title}
          onChange={onTitleChange}
        />
      </Box>
    </Box>
  );
}

export default QualityDefinition;
