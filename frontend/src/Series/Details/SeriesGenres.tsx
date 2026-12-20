import Box from '@mui/material/Box';
import React from 'react';
import Label from 'Components/Label';
import Tooltip from 'Components/Tooltip/Tooltip';
import { kinds, sizes, tooltipPositions } from 'Helpers/Props';

interface SeriesGenresProps {
  genres: string[];
}

function SeriesGenres({ genres }: SeriesGenresProps) {
  const [firstGenre, ...otherGenres] = genres;

  if (otherGenres.length) {
    return (
      <Tooltip
        anchor={
          <Box component="span" sx={{ mr: '15px' }}>
            {firstGenre}
          </Box>
        }
        tooltip={
          <div>
            {otherGenres.map((tag) => {
              return (
                <Label key={tag} kind={kinds.INFO} size={sizes.LARGE}>
                  {tag}
                </Label>
              );
            })}
          </div>
        }
        kind={kinds.INVERSE}
        position={tooltipPositions.TOP}
      />
    );
  }

  return (
    <Box component="span" sx={{ mr: '15px' }}>
      {firstGenre}
    </Box>
  );
}

export default SeriesGenres;
