import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import { SortDirection } from 'Helpers/Props/sortDirections';
import { toggleEpisodesMonitored } from 'Store/Actions/episodeActions';
import {
  fetchSeriesDetailsEpisodeOrder,
  fetchSeriesDetailsUnifiedGridWindow,
  fetchSeriesSceneBookmarks,
  getSceneBookmarkListKey,
  toggleSeriesSceneBookmark,
} from 'Store/Actions/seriesDetailsActions';
import createDimensionsSelector from 'Store/Selectors/createDimensionsSelector';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import SeriesDetailsBookmarkRail, {
  SceneOrderEntry,
} from './SeriesDetailsBookmarkRail';
import SeriesDetailsVirtualEpisodeGrid from './SeriesDetailsVirtualEpisodeGrid';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.seriesDetails.unifiedGrid,
    (state: AppState) => state.seriesDetails.sceneBookmarks,
    (state: AppState) => state.seriesDetails.monitorStatusFilter,
    (state: AppState) => state.seriesDetails.qualityFilter,
    (state: AppState) => state.seriesDetails.runtimeFilter,
    createDimensionsSelector(),
    (
      unifiedGrid,
      sceneBookmarks,
      monitorStatusFilter,
      qualityFilter,
      runtimeFilter,
      dimensions
    ) => {
      return {
        ...unifiedGrid,
        sceneBookmarks,
        monitorStatusFilter,
        qualityFilter,
        runtimeFilter,
        isSmallScreen: dimensions.isSmallScreen,
      };
    }
  );
}

const UNIFIED_GRID_WINDOW_FETCH_DELAY = 100;

const mapDispatchToProps = {
  fetchSeriesDetailsEpisodeOrder,
  fetchSeriesDetailsUnifiedGridWindow,
  fetchSeriesSceneBookmarks,
  toggleSeriesSceneBookmark,
  toggleEpisodesMonitored,
};

interface SeriesDetailsUnifiedGridConnectorProps {
  seriesId: number;
  isSelectMode?: boolean;
  sortKey: string;
  sortDirection: SortDirection;
  monitorStatusFilter?: string;
  qualityFilter?: AnyObject;
  runtimeFilter?: AnyObject;
  sceneOrder: SceneOrderEntry[];
  windowPages?: AnyObject;
  isSceneOrderFetching?: boolean;
  isSceneOrderPopulated?: boolean;
  sceneOrderError?: Error | null;
  sceneBookmarks?: AnyObject;
  isSmallScreen: boolean;
  fetchSeriesDetailsEpisodeOrder(payload?: AnyObject): void;
  fetchSeriesDetailsUnifiedGridWindow(payload?: AnyObject): void;
  fetchSeriesSceneBookmarks(payload?: AnyObject): void;
  toggleSeriesSceneBookmark(payload?: AnyObject): void;
  toggleEpisodesMonitored(payload?: AnyObject): void;
}

function SeriesDetailsUnifiedGridConnector(
  props: SeriesDetailsUnifiedGridConnectorProps
) {
  const {
    seriesId,
    sortKey,
    sortDirection,
    monitorStatusFilter,
    qualityFilter,
    runtimeFilter,
    sceneOrder = [],
    windowPages,
    isSceneOrderFetching,
    isSceneOrderPopulated,
    sceneOrderError,
    sceneBookmarks,
    isSmallScreen,
    isSelectMode = false,
    fetchSeriesDetailsEpisodeOrder: fetchOrder,
    fetchSeriesDetailsUnifiedGridWindow: fetchWindow,
    fetchSeriesSceneBookmarks: fetchBookmarks,
    toggleSeriesSceneBookmark: toggleBookmark,
    toggleEpisodesMonitored: toggleMonitored,
  } = props;

  const gridRef = useRef<HTMLDivElement>(null);
  const windowFetchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const [geometry, setGeometry] = useState({ columns: 1, rowStride: 0 });
  const bookmarkedIds =
    (sceneBookmarks &&
      sceneBookmarks[getSceneBookmarkListKey(sortKey, sortDirection)]) ||
    [];
  const qualityKey = qualityFilter
    ? `${qualityFilter.minIndex}:${qualityFilter.maxIndex}`
    : '';
  const runtimeKey = runtimeFilter
    ? `${runtimeFilter.minMinutes}:${runtimeFilter.maxMinutes}`
    : '';

  useEffect(() => {
    fetchBookmarks({ seriesId });
  }, [seriesId, fetchBookmarks]);

  useEffect(() => {
    fetchOrder({ seriesId, reusePending: true });
  }, [
    seriesId,
    sortKey,
    sortDirection,
    monitorStatusFilter,
    qualityKey,
    runtimeKey,
    fetchOrder,
  ]);

  useEffect(() => {
    return () => {
      if (windowFetchTimerRef.current) {
        clearTimeout(windowFetchTimerRef.current);
        windowFetchTimerRef.current = null;
      }
    };
  }, [
    seriesId,
    sortKey,
    sortDirection,
    monitorStatusFilter,
    qualityKey,
    runtimeKey,
  ]);

  const onMonitorEpisodePress = useCallback(
    (episodeId: number, monitored: boolean) => {
      toggleMonitored({
        episodeIds: [episodeId],
        monitored,
        episodeEntity: 'seriesDetails.unifiedGrid',
      });
    },
    [toggleMonitored]
  );

  const onBookmarkPress = useCallback(
    (episodeId: number) => {
      toggleBookmark({
        seriesId,
        episodeId,
        sortKey,
        sortDirection,
      });
    },
    [seriesId, sortKey, sortDirection, toggleBookmark]
  );

  const onGeometryChange = useCallback(
    (nextGeometry: { columns: number; rowStride: number }) => {
      setGeometry((current) => {
        if (
          current.columns === nextGeometry.columns &&
          current.rowStride === nextGeometry.rowStride
        ) {
          return current;
        }

        return nextGeometry;
      });
    },
    []
  );

  const onVisiblePagesChange = useCallback(
    (pages: number[]) => {
      if (windowFetchTimerRef.current) {
        clearTimeout(windowFetchTimerRef.current);
        windowFetchTimerRef.current = null;
      }

      if (!pages.length) {
        return;
      }

      windowFetchTimerRef.current = setTimeout(() => {
        windowFetchTimerRef.current = null;
        const startPage = pages[0];
        const endPage = pages[pages.length - 1];

        pages.forEach((page) => {
          fetchWindow({
            seriesId,
            page,
            startPage,
            endPage,
          });
        });
      }, UNIFIED_GRID_WINDOW_FETCH_DELAY);
    },
    [fetchWindow, seriesId]
  );

  if (!isSceneOrderPopulated && !sceneOrderError) {
    return (
      <Box sx={{ p: '15px' }}>
        <LoadingIndicator />
      </Box>
    );
  }

  if (sceneOrderError) {
    return <Box sx={{ p: '15px' }}>{translate('EpisodesLoadError')}</Box>;
  }

  if (isSceneOrderPopulated && !sceneOrder.length && !isSceneOrderFetching) {
    return <Box sx={{ p: '15px' }}>{translate('NoEpisodesMatchFilters')}</Box>;
  }

  return (
    <div>
      <Box>
        <Box sx={{ px: '15px', pb: '15px' }}>
          <SeriesDetailsVirtualEpisodeGrid
            ref={gridRef}
            sceneCount={sceneOrder.length}
            orderAnchorId={sceneOrder[0] ? sceneOrder[0].id : 0}
            windowPages={windowPages}
            isSmallScreen={isSmallScreen}
            isSelectMode={isSelectMode}
            episodeEntity="seriesDetails.unifiedGrid"
            bookmarkedIds={bookmarkedIds}
            onBookmarkPress={onBookmarkPress}
            onMonitorEpisodePress={onMonitorEpisodePress}
            onGeometryChange={onGeometryChange}
            onVisiblePagesChange={onVisiblePagesChange}
          />
        </Box>

        <SeriesDetailsBookmarkRail
          anchorRef={gridRef}
          episodeIds={bookmarkedIds}
          sceneOrder={sceneOrder}
          columns={geometry.columns}
          rowStride={geometry.rowStride}
        />
      </Box>

      <Typography
        sx={{
          px: '15px',
          pb: '15px',
          color: 'text.disabled',
          fontSize: 12,
          textAlign: 'center',
        }}
      >
        {sceneOrder.length} {translate('Episodes')}
      </Typography>
    </div>
  );
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(SeriesDetailsUnifiedGridConnector);
