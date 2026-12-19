import moment from 'moment';
import { sortDirections } from 'Helpers/Props';
import { SortDirection } from 'Helpers/Props/sortDirections';
import Series, { Statistics } from 'Series/Series';
import translate from 'Utilities/String/translate';
import {
  filterBuilderProps,
  filterPredicates,
  filters,
  sortPredicates,
} from '../seriesActions';

// The series and JAV series indexes have the same options, but each keeps its own state
export function createSeriesIndexDefaultState() {
  return {
    sortKey: 'sortTitle',
    sortDirection: sortDirections.ASCENDING,
    secondarySortKey: 'sortTitle',
    secondarySortDirection: sortDirections.ASCENDING,
    view: 'posters',

    posterOptions: {
      detailedProgressBar: false,
      size: 'large',
      showTitle: false,
      showMonitored: true,
      showQualityProfile: true,
      showTags: false,
      showSearchAction: false,
    },

    overviewOptions: {
      detailedProgressBar: false,
      size: 'medium',
      showMonitored: true,
      showNetwork: true,
      showQualityProfile: true,
      showPreviousAiring: false,
      showAdded: false,
      showSeasonCount: true,
      showPath: false,
      showSizeOnDisk: false,
      showTags: false,
      showSearchAction: false,
    },

    tableOptions: {
      showBanners: false,
      showSearchAction: false,
    },

    columns: [
      {
        name: 'status',
        columnLabel: () => translate('Status'),
        isSortable: true,
        isVisible: true,
        isModifiable: false,
      },
      {
        name: 'sortTitle',
        label: () => translate('SiteTitle'),
        isSortable: true,
        isVisible: true,
        isModifiable: false,
      },
      {
        name: 'network',
        label: () => translate('Network'),
        isSortable: true,
        isVisible: true,
      },
      {
        name: 'qualityProfileId',
        label: () => translate('QualityProfile'),
        isSortable: true,
        isVisible: true,
      },
      {
        name: 'nextAiring',
        label: () => translate('NextAiring'),
        isSortable: true,
        isVisible: true,
      },
      {
        name: 'previousAiring',
        label: () => translate('PreviousAiring'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'originalLanguage',
        label: () => translate('OriginalLanguage'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'added',
        label: () => translate('Added'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'seasonCount',
        label: () => translate('Seasons'),
        isSortable: true,
        isVisible: true,
      },
      {
        name: 'seasonFolder',
        label: () => translate('SeasonFolder'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'episodeProgress',
        label: () => translate('Episodes'),
        isSortable: true,
        isVisible: true,
      },
      {
        name: 'episodeCount',
        label: () => translate('EpisodeCount'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'latestSeason',
        label: () => translate('LatestSeason'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'year',
        label: () => translate('Year'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'path',
        label: () => translate('Path'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'sizeOnDisk',
        label: () => translate('SizeOnDisk'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'genres',
        label: () => translate('Genres'),
        isSortable: false,
        isVisible: false,
      },
      {
        name: 'certification',
        label: () => translate('Certification'),
        isSortable: false,
        isVisible: false,
      },
      {
        name: 'releaseGroups',
        label: () => translate('ReleaseGroups'),
        isSortable: false,
        isVisible: false,
      },
      {
        name: 'tags',
        label: () => translate('Tags'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'useSceneNumbering',
        label: () => translate('SceneNumbering'),
        isSortable: true,
        isVisible: false,
      },
      {
        name: 'actions',
        columnLabel: () => translate('Actions'),
        isVisible: true,
        isModifiable: false,
      },
    ],

    sortPredicates: {
      ...sortPredicates,

      network: function (item: Series) {
        const network = item.network;

        return network ? network.toLowerCase() : '';
      },

      nextAiring: function (item: Series, direction: SortDirection) {
        const nextAiring = item.nextAiring;

        if (nextAiring) {
          return moment(nextAiring).unix();
        }

        if (direction === sortDirections.DESCENDING) {
          return 0;
        }

        return Number.MAX_VALUE;
      },

      previousAiring: function (item: Series, direction: SortDirection) {
        const previousAiring = item.previousAiring;

        if (previousAiring) {
          return moment(previousAiring).unix();
        }

        if (direction === sortDirections.DESCENDING) {
          return -Number.MAX_VALUE;
        }

        return Number.MAX_VALUE;
      },

      episodeProgress: function (item: Series) {
        const { episodeCount = 0, episodeFileCount = 0 }: Partial<Statistics> =
          item.statistics ?? {};

        const progress = episodeCount
          ? (episodeFileCount / episodeCount) * 100
          : 100;

        return progress + episodeCount / 1000000;
      },

      episodeCount: function (item: Series) {
        return item.statistics?.totalEpisodeCount || 0;
      },

      seasonCount: function (item: Series) {
        return item.statistics?.seasonCount;
      },

      originalLanguage: function (item: Series) {
        return item.originalLanguage?.name;
      },
    },

    selectedFilterKey: 'all',

    filters,

    filterPredicates,

    filterBuilderProps,
  };
}

export function createSeriesIndexPersistState(section: string) {
  return [
    'sortKey',
    'sortDirection',
    'selectedFilterKey',
    'customFilters',
    'view',
    'columns',
    'posterOptions',
    'overviewOptions',
    'tableOptions',
  ].map((key) => `${section}.${key}`);
}
