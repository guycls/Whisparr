import Box from '@mui/material/Box';
import React from 'react';
import Alert from 'Components/Alert';
import FieldSet from 'Components/FieldSet';
import PageSectionContent from 'Components/Page/PageSectionContent';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import TagConnector from './TagConnector';

const sxTags = {
  display: 'flex',
  flexWrap: 'wrap',
};

interface TagsProps
  extends Omit<
    PropsOf<typeof PageSectionContent>,
    'errorMessage' | 'children'
  > {
  items: AnyObject[];
}

function Tags(props: TagsProps) {
  const { items, ...otherProps } = props;

  if (!items.length) {
    return (
      <Alert kind={kinds.INFO}>{translate('NoTagsHaveBeenAddedYet')}</Alert>
    );
  }

  return (
    <FieldSet legend={translate('Tags')}>
      <PageSectionContent
        errorMessage={translate('TagsLoadError')}
        {...otherProps}
      >
        <Box sx={sxTags}>
          {items.map((item) => {
            return (
              <TagConnector
                key={item.id}
                {...(item as PropsOf<typeof TagConnector>)}
              />
            );
          })}
        </Box>
      </PageSectionContent>
    </FieldSet>
  );
}

export default Tags;
