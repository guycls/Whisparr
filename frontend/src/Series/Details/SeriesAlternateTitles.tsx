import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';
import { AnyObject } from 'typings/dynamic';

interface SeriesAlternateTitlesProps {
  alternateTitles: AnyObject[];
}

function SeriesAlternateTitles({
  alternateTitles,
}: SeriesAlternateTitlesProps) {
  return (
    <Box component="ul">
      {alternateTitles.map((alternateTitle) => {
        return (
          <Box
            component="li"
            key={alternateTitle.title}
            sx={{ whiteSpace: 'nowrap' }}
          >
            {alternateTitle.title}
            {alternateTitle.comment && (
              <Typography
                component="span"
                sx={{ color: 'text.secondary', fontSize: 12 }}
              >
                {' '}
                {alternateTitle.comment}
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

export default SeriesAlternateTitles;
