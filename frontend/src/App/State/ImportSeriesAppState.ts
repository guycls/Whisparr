import { Error } from 'App/State/AppSectionState';
import Series from 'Series/Series';

export interface ImportSeriesItem {
  id: string;
  path: string;
  relativePath: string;
  term: string;
  monitor: string;
  qualityProfileId: number;
  seriesType: string;
  isFetching: boolean;
  isPopulated: boolean;
  isQueued: boolean;
  error: Error | null;
  items: Series[];
  selectedSeries?: Series;
}

interface ImportSeriesAppState {
  isLookingUpSeries: boolean;
  isImporting: boolean;
  isImported: boolean;
  importError: Error | null;
  items: ImportSeriesItem[];
}

export default ImportSeriesAppState;
