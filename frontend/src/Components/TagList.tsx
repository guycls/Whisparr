import Box from '@mui/material/Box';
import React from 'react';
import { Tag } from 'App/State/TagsAppState';
import { kinds } from 'Helpers/Props';
import sortByProp from 'Utilities/Array/sortByProp';
import Label from './Label';

interface TagListProps {
  tags: number[];
  tagList: Tag[];
}

function TagList({ tags, tagList }: TagListProps) {
  const sortedTags = tags
    .map((tagId) => tagList.find((tag) => tag.id === tagId))
    .filter((tag): tag is Tag => !!tag)
    .sort(sortByProp('label'));

  return (
    <Box sx={{ flex: '1 0 auto' }}>
      {sortedTags.map((tag) => {
        return (
          <Label key={tag.id} kind={kinds.INFO}>
            {tag.label}
          </Label>
        );
      })}
    </Box>
  );
}

export default TagList;
