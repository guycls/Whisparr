import Box from '@mui/material/Box';
import React from 'react';
import Label from 'Components/Label';
import { kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';

interface ImportSeriesTitleProps {
  title: string;
  year: number;
  network?: string;
  isExistingSeries: boolean;
}

function ImportSeriesTitle(props: ImportSeriesTitleProps) {
  const { title, year, network, isExistingSeries } = props;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flex: '0 1 auto',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          overflow: 'hidden',
          maxWidth: '100%',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </Box>

      {!title.contains(year) && year > 0 ? (
        <Box component="span" sx={{ mx: '5px', color: 'var(--disabledColor)' }}>
          ({year})
        </Box>
      ) : null}

      {network ? <Label>{network}</Label> : null}

      {isExistingSeries ? (
        <Label kind={kinds.WARNING}>{translate('Existing')}</Label>
      ) : null}
    </Box>
  );
}

export default ImportSeriesTitle;
