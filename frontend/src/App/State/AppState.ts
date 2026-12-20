import { RouterState } from 'connected-react-router';
import Episode from 'Episode/Episode';
import { SortDirection } from 'Helpers/Props/sortDirections';
import { AnyObject } from 'typings/dynamic';
import History from 'typings/History';
import AddSeriesAppState from './AddSeriesAppState';
import BaseAppSectionState, { Error } from './AppSectionState';
import BlocklistAppState from './BlocklistAppState';
import CalendarAppState from './CalendarAppState';
import CaptchaAppState from './CaptchaAppState';
import CommandAppState from './CommandAppState';
import CustomFiltersAppState from './CustomFiltersAppState';
import EpisodeFilesAppState from './EpisodeFilesAppState';
import EpisodesAppState from './EpisodesAppState';
import HistoryAppState from './HistoryAppState';
import ImportSeriesAppState from './ImportSeriesAppState';
import InteractiveImportAppState from './InteractiveImportAppState';
import OAuthAppState from './OAuthAppState';
import ParseAppState from './ParseAppState';
import PathsAppState from './PathsAppState';
import ProviderOptionsAppState from './ProviderOptionsAppState';
import QueueAppState from './QueueAppState';
import ReleasesAppState from './ReleasesAppState';
import RootFolderAppState from './RootFolderAppState';
import SeriesAppState, { SeriesIndexAppState } from './SeriesAppState';
import SettingsAppState from './SettingsAppState';
import SiteRipAppState from './SiteRipAppState';
import SystemAppState from './SystemAppState';
import TagsAppState from './TagsAppState';
import WantedAppState from './WantedAppState';

export interface FilterBuilderPropOption {
  id: string;
  name: string;
}

export interface FilterBuilderProp<T> {
  name: string;
  label: string;
  type: string;
  valueType?: string;
  optionsSelector?: (items: T[]) => FilterBuilderPropOption[];
}

export interface PropertyFilter {
  key: string;
  value: boolean | string | number | string[] | number[];
  type: string;
}

export interface Filter {
  key: string;
  label: string | (() => string);
  filters: PropertyFilter[];
}

export interface CustomFilter {
  id: number;
  type: string;
  label: string;
  filters: PropertyFilter[];
}

export interface Message {
  id: number;
  name: string;
  message: string;
  type: string;
  hideAfter: number;
}

export interface AppSectionState {
  isUpdated: boolean;
  isConnected: boolean;
  isReconnecting: boolean;
  isDisconnected: boolean;
  isRestarting: boolean;
  isSidebarVisible: boolean;
  sidebarWidth: number;
  messages: {
    items: Message[];
  };
  translations: {
    isFetching: boolean;
    isPopulated: boolean;
    error: Error | null;
  };
  version: string;
  prevVersion?: string;
  dimensions: {
    isSmallScreen: boolean;
    isMediumScreen: boolean;
    isLargeScreen: boolean;
    width: number;
    height: number;
  };
}

interface AppState {
  addSeries: AddSeriesAppState;
  app: AppSectionState;
  blocklist: BlocklistAppState;
  calendar: CalendarAppState;
  captcha: CaptchaAppState;
  commands: CommandAppState;
  customFilters: CustomFiltersAppState;
  episodeFiles: EpisodeFilesAppState;
  episodes: EpisodesAppState;
  episodesSelection: EpisodesAppState;
  history: HistoryAppState;
  episodeHistory: BaseAppSectionState<History>;
  importSeries: ImportSeriesAppState;
  interactiveImport: InteractiveImportAppState;
  oAuth: OAuthAppState;
  organizePreview: BaseAppSectionState<AnyObject>;
  parse: ParseAppState;
  paths: PathsAppState;
  providerOptions: ProviderOptionsAppState;
  queue: QueueAppState;
  releases: ReleasesAppState;
  rootFolders: RootFolderAppState;
  router: RouterState;
  javSeriesIndex: SeriesIndexAppState;
  series: SeriesAppState;
  seriesDetails: {
    view: 'list' | 'grid' | 'unifiedGrid';
    monitorStatusFilter:
      | 'all'
      | 'monitored'
      | 'unmonitored'
      | 'downloaded'
      | 'missing';
    qualityFilter: {
      minIndex: number;
      maxIndex: number;
    };
    runtimeFilter: {
      minMinutes: number;
      maxMinutes: number | null;
    };
    maxEpisodeRuntime: number;
    activeSeriesId: number;
    cardSize: number;
    sceneModalPanePercent: number;
    sceneBookmarks: {
      seriesId: number;
      isFetching: boolean;
      isPopulated: boolean;
      error: unknown;
      releaseDateAscending: number[];
      releaseDateDescending: number[];
      titleAscending: number[];
      titleDescending: number[];
    };
    unifiedGrid: {
      sortKey: string;
      sortDirection: SortDirection;
      windowPageSize: number;
      windowPages: Record<number, Episode[]>;
      windowFetchingPages: number[];
      sceneOrder: {
        id: number;
        title: string;
        monitored: boolean;
        episodeFileId: number;
      }[];
      isSceneOrderFetching: boolean;
      isSceneOrderPopulated: boolean;
      sceneOrderError: Error | null;
    };
  };
  seriesHistory: BaseAppSectionState<History>;
  seriesIndex: SeriesIndexAppState;
  siteRip: SiteRipAppState;
  settings: SettingsAppState;
  system: SystemAppState;
  tags: TagsAppState;
  wanted: WantedAppState;
}

export default AppState;
