import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import EpisodeHistoryRow from './EpisodeHistoryRow';

interface EpisodeHistoryProps {
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  items: AnyObject[];
  onMarkAsFailedPress(historyId: number): void;
  selectedTab: unknown;
}

class EpisodeHistory extends Component<EpisodeHistoryProps> {
  static defaultProps = {
    selectedTab: 'details',
  };

  //
  // Render

  render() {
    const { isFetching, isPopulated, error, items, onMarkAsFailedPress } =
      this.props;

    const hasItems = !!items.length;

    if (isFetching) {
      return <LoadingIndicator />;
    }

    if (!isFetching && !!error) {
      return (
        <Alert kind={kinds.DANGER}>
          {translate('EpisodeHistoryLoadError')}
        </Alert>
      );
    }

    if (isPopulated && !hasItems && !error) {
      return <Alert kind={kinds.INFO}>{translate('NoEpisodeHistory')}</Alert>;
    }

    if (isPopulated && hasItems && !error) {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {items.map((item) => {
            return (
              <EpisodeHistoryRow
                key={item.id}
                {...(item as PropsOf<typeof EpisodeHistoryRow>)}
                onMarkAsFailedPress={onMarkAsFailedPress}
              />
            );
          })}
        </Box>
      );
    }

    return null;
  }
}

export default EpisodeHistory;
