import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import FieldSet from 'Components/FieldSet';
import PageSectionContent from 'Components/Page/PageSectionContent';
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

const sxSizeLimit = {
  flex: '0 1 500px',
};

const sxMegabytesPerMinute = {
  flex: '0 0 250px',
};

const sxSizeLimitHelpTextContainer = (theme: Theme) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  mt: theme.spacing(2.5),
  maxWidth: 1000,
});

const sxSizeLimitHelpText = (theme: Theme) => ({
  maxWidth: 500,
  color: theme.palette.text.secondary,
});

const sxDefinitions = {
  '&:first-child': {
    borderTop: 'none',
  },
};

interface QualityDefinitionsProps {
  isFetching: boolean;
  error?: Error | null;
  defaultProfile?: AnyObject;
  items: AnyObject[];
  advancedSettings: boolean;
}

class QualityDefinitions extends Component<QualityDefinitionsProps> {
  //
  // Render

  render() {
    const { items, advancedSettings, ...otherProps } = this.props;

    return (
      <FieldSet legend={translate('QualityDefinitions')}>
        <PageSectionContent
          errorMessage={translate('QualityDefinitionsLoadError')}
          {...otherProps}
        >
          <Box sx={sxHeader}>
            <Box sx={sxQuality}>{translate('Quality')}</Box>
            <Box sx={sxTitle}>{translate('Title')}</Box>
            <Box sx={sxSizeLimit}>{translate('SizeLimit')}</Box>

            {advancedSettings ? (
              <Box sx={sxMegabytesPerMinute}>
                {translate('MegabytesPerMinute')}
              </Box>
            ) : null}
          </Box>

          <Box sx={sxDefinitions}>
            {items.map((item) => {
              return (
                <QualityDefinitionConnector
                  key={item.id}
                  {...(item as PropsOf<typeof QualityDefinitionConnector>)}
                  advancedSettings={advancedSettings}
                />
              );
            })}
          </Box>

          <Box sx={sxSizeLimitHelpTextContainer}>
            <Box sx={sxSizeLimitHelpText}>
              {translate('QualityLimitsHelpText')}
            </Box>
          </Box>
        </PageSectionContent>
      </FieldSet>
    );
  }
}

export default QualityDefinitions;
