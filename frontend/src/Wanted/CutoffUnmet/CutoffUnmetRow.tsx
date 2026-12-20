import React from 'react';
import RelativeDateCell from 'Components/Table/Cells/RelativeDateCell';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import TableSelectCell from 'Components/Table/Cells/TableSelectCell';
import Column from 'Components/Table/Column';
import TableRow from 'Components/Table/TableRow';
import episodeEntities from 'Episode/episodeEntities';
import EpisodeNumber from 'Episode/EpisodeNumber';
import EpisodeSearchCell from 'Episode/EpisodeSearchCell';
import EpisodeStatus from 'Episode/EpisodeStatus';
import EpisodeTitleLink from 'Episode/EpisodeTitleLink';
import EpisodeFileLanguageConnector from 'EpisodeFile/EpisodeFileLanguageConnector';
import Series from 'Series/Series';
import SeriesTitleLink from 'Series/SeriesTitleLink';
import { AnyObject } from 'typings/dynamic';
import { SelectStateInputProps } from 'typings/props';

interface CutoffUnmetRowProps {
  id: number;
  episodeFileId: number;
  series: Series;
  seasonNumber: number;
  absoluteEpisodeNumber?: number;
  sceneSeasonNumber?: number;
  sceneEpisodeNumber?: number;
  sceneAbsoluteEpisodeNumber?: number;
  actors: AnyObject[];
  unverifiedSceneNumbering: boolean;
  releaseDate: string;
  lastSearchTime?: string;
  title: string;
  isSelected?: boolean;
  columns: Column[];
  onSelectedChange(change: SelectStateInputProps): void;
}

function CutoffUnmetRow(props: CutoffUnmetRowProps) {
  const {
    id,
    episodeFileId,
    series,
    seasonNumber,
    absoluteEpisodeNumber,
    unverifiedSceneNumbering,
    actors,
    releaseDate,
    lastSearchTime,
    title,
    isSelected,
    columns,
    onSelectedChange,
  } = props;

  return (
    <TableRow>
      <TableSelectCell
        id={id}
        isSelected={isSelected}
        onSelectedChange={onSelectedChange}
      />

      {columns.map((column) => {
        const { name, isVisible } = column;

        if (!isVisible) {
          return null;
        }

        if (name === 'series.sortTitle') {
          return (
            <TableRowCell key={name}>
              <SeriesTitleLink
                titleSlug={series.titleSlug}
                title={series.title}
              />
            </TableRowCell>
          );
        }

        if (name === 'episode') {
          return (
            <TableRowCell key={name} sx={{ width: 100 }}>
              <EpisodeNumber
                seasonNumber={seasonNumber}
                absoluteEpisodeNumber={absoluteEpisodeNumber}
                alternateTitles={series.alternateTitles}
                unverifiedSceneNumbering={unverifiedSceneNumbering}
              />
            </TableRowCell>
          );
        }

        if (name === 'episodes.title') {
          return (
            <TableRowCell key={name}>
              <EpisodeTitleLink
                episodeId={id}
                seriesId={series.id}
                episodeEntity={episodeEntities.WANTED_CUTOFF_UNMET}
                episodeTitle={title}
                showOpenSeriesButton={true}
              />
            </TableRowCell>
          );
        }

        if (name === 'actors') {
          const joinedPerformers = actors
            .map((a) => a.character)
            .slice(0, 4)
            .join(', ');

          return (
            <TableRowCell key={name} sx={{ width: 400 }}>
              <span title={joinedPerformers}>{joinedPerformers}</span>
            </TableRowCell>
          );
        }

        if (name === 'episodes.airDateUtc') {
          return <RelativeDateCell key={name} date={releaseDate} />;
        }

        if (name === 'episodes.lastSearchTime') {
          return (
            <RelativeDateCell
              key={name}
              date={lastSearchTime}
              includeSeconds={true}
            />
          );
        }

        if (name === 'languages') {
          return (
            <TableRowCell key={name} sx={{ width: 100 }}>
              <EpisodeFileLanguageConnector episodeFileId={episodeFileId} />
            </TableRowCell>
          );
        }

        if (name === 'status') {
          return (
            <TableRowCell key={name} sx={{ width: 100 }}>
              <EpisodeStatus
                episodeId={id}
                episodeFileId={episodeFileId}
                episodeEntity={episodeEntities.WANTED_CUTOFF_UNMET}
              />
            </TableRowCell>
          );
        }

        if (name === 'actions') {
          return (
            <EpisodeSearchCell
              key={name}
              episodeId={id}
              seriesId={series.id}
              episodeTitle={title}
              episodeEntity={episodeEntities.WANTED_CUTOFF_UNMET}
            />
          );
        }

        return null;
      })}
    </TableRow>
  );
}

CutoffUnmetRow.defaultProps = {
  actors: [],
};

export default CutoffUnmetRow;
