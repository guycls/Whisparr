import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import Table from 'Components/Table/Table';
import TableBody from 'Components/Table/TableBody';
import { icons, kinds } from 'Helpers/Props';
import formatSeason from 'Season/formatSeason';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import SeriesHistoryRowConnector from './SeriesHistoryRowConnector';

const columns = [
  {
    name: 'eventType',
    isVisible: true,
  },
  {
    name: 'episode',
    label: () => translate('Episode'),
    isVisible: true,
  },
  {
    name: 'sourceTitle',
    label: () => translate('SourceTitle'),
    isVisible: true,
  },
  {
    name: 'languages',
    label: () => translate('Languages'),
    isVisible: true,
  },
  {
    name: 'quality',
    label: () => translate('Quality'),
    isVisible: true,
  },
  {
    name: 'date',
    label: () => translate('Date'),
    isVisible: true,
  },
  {
    name: 'details',
    label: () => translate('Details'),
    isVisible: true,
  },
  {
    name: 'customFormatScore',
    label: React.createElement(Icon, {
      name: icons.SCORE,
      title: () => translate('CustomFormatScore'),
    }),
    isSortable: true,
    isVisible: true,
  },
  {
    name: 'actions',
    label: () => translate('Actions'),
    isVisible: true,
  },
];

interface SeriesHistoryModalContentProps {
  seasonNumber?: number;
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  items: AnyObject[];
  onMarkAsFailedPress(historyId: number): void;
  onModalClose(): void;
}

class SeriesHistoryModalContent extends Component<SeriesHistoryModalContentProps> {
  //
  // Render

  render() {
    const {
      seasonNumber,
      isFetching,
      isPopulated,
      error,
      items,
      onMarkAsFailedPress,
      onModalClose,
    } = this.props;

    const fullSeries = seasonNumber == null;
    const hasItems = !!items.length;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>
          {seasonNumber == null
            ? translate('History')
            : translate('HistoryModalHeaderSeason', {
                season: formatSeason(seasonNumber),
              })}
        </ModalHeader>

        <ModalBody>
          {isFetching && <LoadingIndicator />}

          {!isFetching && !!error && (
            <Alert kind={kinds.DANGER}>{translate('HistoryLoadError')}</Alert>
          )}

          {isPopulated && !hasItems && !error && (
            <div>{translate('NoHistory')}</div>
          )}

          {isPopulated && hasItems && !error && (
            <Table columns={columns}>
              <TableBody>
                {items.map((item) => {
                  return (
                    <SeriesHistoryRowConnector
                      key={item.id}
                      fullSeries={fullSeries}
                      {...(item as PropsOf<typeof SeriesHistoryRowConnector>)}
                      onMarkAsFailedPress={onMarkAsFailedPress}
                    />
                  );
                })}
              </TableBody>
            </Table>
          )}
        </ModalBody>

        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Close')}</Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default SeriesHistoryModalContent;
