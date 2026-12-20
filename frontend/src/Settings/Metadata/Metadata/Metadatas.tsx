import Box from '@mui/material/Box';
import React from 'react';
import { Error } from 'App/State/AppSectionState';
import FieldSet from 'Components/FieldSet';
import PageSectionContent from 'Components/Page/PageSectionContent';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import Metadata from './Metadata';

const sxMetadatas = {
  display: 'flex',
  flexWrap: 'wrap',
};

interface MetadatasProps {
  isFetching: boolean;
  error?: Error | null;
  items: AnyObject[];
}

function Metadatas(props: MetadatasProps) {
  const { items, ...otherProps } = props;

  return (
    <FieldSet legend={translate('Metadata')}>
      <PageSectionContent
        errorMessage={translate('MetadataLoadError')}
        {...otherProps}
      >
        <Box sx={sxMetadatas}>
          {items.map((item) => {
            return (
              <Metadata key={item.id} {...(item as PropsOf<typeof Metadata>)} />
            );
          })}
        </Box>
      </PageSectionContent>
    </FieldSet>
  );
}

export default Metadatas;
