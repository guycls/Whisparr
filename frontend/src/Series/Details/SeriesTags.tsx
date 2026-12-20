import React from 'react';
import Label from 'Components/Label';
import { kinds, sizes } from 'Helpers/Props';

interface SeriesTagsProps {
  tags: string[];
}

function SeriesTags({ tags }: SeriesTagsProps) {
  return (
    <div>
      {tags.map((tag) => {
        return (
          <Label key={tag} kind={kinds.INFO} size={sizes.LARGE}>
            {tag}
          </Label>
        );
      })}
    </div>
  );
}

export default SeriesTags;
