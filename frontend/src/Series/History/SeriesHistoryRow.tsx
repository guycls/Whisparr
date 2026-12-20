import React, { Component } from 'react';
import HistoryDetails from 'Activity/History/Details/HistoryDetails';
import HistoryEventTypeCell from 'Activity/History/HistoryEventTypeCell';
import Icon from 'Components/Icon';
import IconButton from 'Components/Link/IconButton';
import ConfirmModal from 'Components/Modal/ConfirmModal';
import RelativeDateCell from 'Components/Table/Cells/RelativeDateCell';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import TableRow from 'Components/Table/TableRow';
import Popover from 'Components/Tooltip/Popover';
import Tooltip from 'Components/Tooltip/Tooltip';
import Episode from 'Episode/Episode';
import EpisodeFormats from 'Episode/EpisodeFormats';
import EpisodeLanguages from 'Episode/EpisodeLanguages';
import EpisodeNumber from 'Episode/EpisodeNumber';
import EpisodeQuality from 'Episode/EpisodeQuality';
import { icons, kinds, tooltipPositions } from 'Helpers/Props';
import Language from 'Language/Language';
import { QualityModel } from 'Quality/Quality';
import Series from 'Series/Series';
import CustomFormat from 'typings/CustomFormat';
import { HistoryData, HistoryEventType } from 'typings/History';
import formatCustomFormatScore from 'Utilities/Number/formatCustomFormatScore';
import translate from 'Utilities/String/translate';

const historyCellSx = {
  p: 1,
  lineHeight: 1.52857143,
  whiteSpace: { xs: 'nowrap', md: 'normal' },
};

function getTitle(eventType: string) {
  switch (eventType) {
    case 'grabbed':
      return 'Grabbed';
    case 'seriesFolderImported':
      return 'Site Folder Imported';
    case 'downloadFolderImported':
      return 'Download Folder Imported';
    case 'downloadFailed':
      return 'Download Failed';
    case 'episodeFileDeleted':
      return 'Episode File Deleted';
    case 'episodeFileRenamed':
      return 'Episode File Renamed';
    default:
      return 'Unknown';
  }
}

interface SeriesHistoryRowProps {
  id: number;
  fullSeries?: boolean;
  eventType: HistoryEventType;
  sourceTitle: string;
  languages: Language[];
  quality: QualityModel;
  qualityCutoffNotMet: boolean;
  customFormats: CustomFormat[];
  date: string;
  data: HistoryData;
  downloadId?: string;
  hardLinks?: string[];
  series: Series;
  episode?: Episode;
  customFormatScore: number;
  onMarkAsFailedPress(id: number): void;
}

interface SeriesHistoryRowState {
  isMarkAsFailedModalOpen: boolean;
}

class SeriesHistoryRow extends Component<
  SeriesHistoryRowProps,
  SeriesHistoryRowState
> {
  //
  // Lifecycle

  constructor(props: SeriesHistoryRowProps, context: unknown) {
    super(props, context);

    this.state = {
      isMarkAsFailedModalOpen: false,
    };
  }

  //
  // Listeners

  onMarkAsFailedPress = () => {
    this.setState({ isMarkAsFailedModalOpen: true });
  };

  onConfirmMarkAsFailed = () => {
    this.props.onMarkAsFailedPress(this.props.id);
    this.setState({ isMarkAsFailedModalOpen: false });
  };

  onMarkAsFailedModalClose = () => {
    this.setState({ isMarkAsFailedModalOpen: false });
  };

  //
  // Render

  render() {
    const {
      eventType,
      sourceTitle,
      languages,
      quality,
      qualityCutoffNotMet,
      customFormats,
      date,
      data,
      downloadId,
      hardLinks,
      series,
      episode,
      customFormatScore,
    } = this.props;

    const { isMarkAsFailedModalOpen } = this.state;

    const EpisodeComponent = EpisodeNumber;

    if (!series || !episode) {
      return null;
    }

    return (
      <TableRow>
        <HistoryEventTypeCell eventType={eventType} data={data} />

        <TableRowCell key={name as unknown as string}>
          <EpisodeComponent
            seasonNumber={episode.seasonNumber}
            releaseDate={episode.releaseDate}
            absoluteEpisodeNumber={episode.absoluteEpisodeNumber}
            alternateTitles={series.alternateTitles}
          />
        </TableRowCell>

        <TableRowCell sx={{ ...historyCellSx, wordBreak: 'break-word' }}>
          {sourceTitle}
        </TableRowCell>

        <TableRowCell>
          <EpisodeLanguages languages={languages} />
        </TableRowCell>

        <TableRowCell>
          <EpisodeQuality
            quality={quality}
            isCutoffNotMet={qualityCutoffNotMet}
          />
        </TableRowCell>

        <TableRowCell>
          <EpisodeFormats formats={customFormats} />
        </TableRowCell>

        <TableRowCell>
          {formatCustomFormatScore(customFormatScore, customFormats.length)}
        </TableRowCell>

        <RelativeDateCell
          date={date}
          includeSeconds={true}
          includeTime={true}
        />

        <TableRowCell sx={{ ...historyCellSx, width: 65 }}>
          <Popover
            anchor={<Icon name={icons.INFO} />}
            title={getTitle(eventType)}
            body={
              <HistoryDetails
                eventType={eventType}
                sourceTitle={sourceTitle}
                data={data}
                downloadId={downloadId}
                hardLinks={hardLinks}
              />
            }
            position={tooltipPositions.LEFT}
          />
        </TableRowCell>

        <TableRowCell>
          <Tooltip
            anchor={formatCustomFormatScore(
              customFormatScore,
              customFormats.length
            )}
            tooltip={<EpisodeFormats formats={customFormats} />}
            position={tooltipPositions.BOTTOM}
          />
        </TableRowCell>

        <TableRowCell sx={{ ...historyCellSx, width: 65 }}>
          {eventType === 'grabbed' && (
            <IconButton
              title={translate('MarkAsFailed')}
              name={icons.REMOVE}
              onPress={this.onMarkAsFailedPress}
            />
          )}
        </TableRowCell>

        <ConfirmModal
          isOpen={isMarkAsFailedModalOpen}
          kind={kinds.DANGER}
          title={translate('MarkAsFailed')}
          message={translate('MarkAsFailedConfirmation', { sourceTitle })}
          confirmLabel={translate('MarkAsFailed')}
          onConfirm={this.onConfirmMarkAsFailed}
          onCancel={this.onMarkAsFailedModalClose}
        />
      </TableRow>
    );
  }
}

export default SeriesHistoryRow;
