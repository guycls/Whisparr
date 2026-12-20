import { FilterBuilderProp } from 'App/State/AppState';

export type FilterValue = boolean | string | number;

interface FilterBuilderRowOnChangeProps {
  name: string;
  value: unknown[];
}

interface FilterBuilderRowValueProps {
  filterType?: string;
  filterValue: FilterValue[];
  // The items of the section that is filtered
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  selectedFilterBuilderProp: FilterBuilderProp<any>;
  sectionItems?: unknown[];
  onChange(payload: FilterBuilderRowOnChangeProps): void;
}

export default FilterBuilderRowValueProps;
