import Box from '@mui/material/Box';
import React, { useCallback } from 'react';
import Icon from 'Components/Icon';
import Link from 'Components/Link/Link';
import { icons } from 'Helpers/Props';
import ImportSeriesTitle from './ImportSeriesTitle';

interface ImportSeriesSearchResultProps {
  tvdbId: number;
  title: string;
  year: number;
  network?: string;
  isExistingSeries: boolean;
  onPress(tvdbId: number): void;
}

function ImportSeriesSearchResult(props: ImportSeriesSearchResultProps) {
  const { tvdbId, title, year, network, isExistingSeries, onPress } = props;

  const onPressCallback = useCallback(() => onPress(tvdbId), [tvdbId, onPress]);

  return (
    <Box
      sx={{
        display: 'flex',
        py: '10px',
        px: '20px',
        width: '100%',
        '&:hover': {
          backgroundColor: 'var(--menuItemHoverBackgroundColor)',
        },
      }}
    >
      <Link
        sx={{ flex: '1 0 0', overflow: 'hidden' }}
        onPress={onPressCallback}
      >
        <ImportSeriesTitle
          title={title}
          year={year}
          network={network}
          isExistingSeries={isExistingSeries}
        />
      </Link>

      <Link
        sx={{ ml: 'auto', color: 'var(--textColor)' }}
        to={`https://theporndb.net/sites/${tvdbId}`}
      >
        <Box component="span" sx={{ ml: '10px', display: 'inline-flex' }}>
          <Icon name={icons.EXTERNAL_LINK} size={16} />
        </Box>
      </Link>
    </Box>
  );
}

export default ImportSeriesSearchResult;
