import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import FieldSet from 'Components/FieldSet';
import PageSectionContent from 'Components/Page/PageSectionContent';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import QualityDefinitionConnector from './QualityDefinitionConnector';

const sxHeader = (theme: Theme) => ({
  display: 'flex',
  fontWeight: 'bold',
  [theme.breakpoints.down('md')]: {
    display: 'none',
  },
});

const sxQuality = {
  flex: '0 1 250px',
};

const sxTitle = {
  flex: '0 1 250px',
};

interface QualityDefinitionsProps {
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  items: AnyObject[];
}

function QualityDefinitions(props: QualityDefinitionsProps) {
  const { items, isFetching, isPopulated, error } = props;

  return (
    <FieldSet legend={translate('QualityDefinitions')}>
      <PageSectionContent
        errorMessage={translate('QualityDefinitionsLoadError')}
        isFetching={isFetching}
        isPopulated={isPopulated}
        error={error}
      >
        <Alert kind={kinds.INFO}>
          {translate('QualitySizeLimitsMovedToProfiles')}
        </Alert>

        <Box sx={sxHeader}>
          <Box sx={sxQuality}>{translate('Quality')}</Box>
          <Box sx={sxTitle}>{translate('Title')}</Box>
        </Box>

        <div>
          {items.map((item) => {
            return (
              <QualityDefinitionConnector
                key={item.id}
                {...(item as PropsOf<typeof QualityDefinitionConnector>)}
              />
            );
          })}
        </div>
      </PageSectionContent>
    </FieldSet>
  );
}

export default QualityDefinitions;
