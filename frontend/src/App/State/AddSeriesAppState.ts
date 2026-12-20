import AppSectionState, { Error } from 'App/State/AppSectionState';
import Series from 'Series/Series';

export interface AddSeriesDefaults {
  rootFolderPath: string;
  monitor: string;
  seriesType: string;
  qualityProfileId: number;
  searchForMissingEpisodes: boolean;
  searchForCutoffUnmetEpisodes: boolean;
  tags: number[];
}

interface AddSeriesAppState extends AppSectionState<Series> {
  isAdding: boolean;
  isAdded: boolean;
  addError: Error | null;
  defaults: AddSeriesDefaults;
}

export default AddSeriesAppState;
