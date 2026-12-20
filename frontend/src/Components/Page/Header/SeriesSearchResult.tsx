import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';
import Label from 'Components/Label';
import { kinds } from 'Helpers/Props';
import { Image } from 'Series/Series';
import SeriesPoster from 'Series/SeriesPoster';
import { AnyObject } from 'typings/dynamic';

interface SeriesSearchResultProps {
  title: string;
  images: Image[];
  alternateTitles: AnyObject[];
  tags: AnyObject[];
  match: AnyObject;
  safeForWorkMode?: boolean;
}

function SeriesSearchResult(props: SeriesSearchResultProps) {
  const { match, title, images, alternateTitles, tags, safeForWorkMode } =
    props;

  let alternateTitle = null;
  let tag = null;

  if (match.key === 'alternateTitles.title') {
    alternateTitle = alternateTitles[match.arrayIndex];
  } else if (match.key === 'tags.label') {
    tag = tags[match.arrayIndex];
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
      <SeriesPoster
        images={images}
        blur={safeForWorkMode}
        size={250}
        lazy={false}
        overflow={true}
        style={{ width: 80, height: 35, objectFit: 'contain' }}
      />

      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap={true}>{title}</Typography>

        {alternateTitle ? (
          <Typography variant="body2" color="text.secondary" noWrap={true}>
            {alternateTitle.title}
          </Typography>
        ) : null}

        {tag ? (
          <Label key={tag.id} kind={kinds.INFO}>
            {tag.label}
          </Label>
        ) : null}
      </Box>
    </Box>
  );
}

export default SeriesSearchResult;
