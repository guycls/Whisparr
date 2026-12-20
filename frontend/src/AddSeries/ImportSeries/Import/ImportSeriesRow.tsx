import React from 'react';
import FormInputGroup from 'Components/Form/FormInputGroup';
import VirtualTableRowCell from 'Components/Table/Cells/VirtualTableRowCell';
import VirtualTableSelectCell from 'Components/Table/Cells/VirtualTableSelectCell';
import { inputTypes } from 'Helpers/Props';
import Series from 'Series/Series';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { SelectStateInputProps } from 'typings/props';
import ImportSeriesSelectSeriesConnector from './SelectSeries/ImportSeriesSelectSeriesConnector';

interface ImportSeriesRowProps {
  id: string;
  relativePath: string;
  monitor: string;
  qualityProfileId: number;
  selectedSeries?: Series;
  isExistingSeries: boolean;
  items: AnyObject[];
  isSelected?: boolean;
  onSelectedChange(change: SelectStateInputProps): void;
  onInputChange(change: InputChanged): void;
}

function ImportSeriesRow(props: ImportSeriesRowProps) {
  const {
    id,
    relativePath,
    monitor,
    qualityProfileId,
    selectedSeries,
    isExistingSeries,
    isSelected,
    onSelectedChange,
    onInputChange,
  } = props;

  return (
    <>
      <VirtualTableSelectCell
        id={id}
        isSelected={isSelected}
        isDisabled={!selectedSeries || isExistingSeries}
        onSelectedChange={onSelectedChange}
      />

      <VirtualTableRowCell sx={{ flex: '1 0 200px', lineHeight: '36px' }}>
        {relativePath}
      </VirtualTableRowCell>

      <VirtualTableRowCell sx={{ flex: '0 1 200px', minWidth: 185 }}>
        <FormInputGroup
          type={inputTypes.MONITOR_EPISODES_SELECT}
          name="monitor"
          value={monitor}
          onChange={onInputChange}
        />
      </VirtualTableRowCell>

      <VirtualTableRowCell sx={{ flex: '0 1 250px', minWidth: 170 }}>
        <FormInputGroup
          type={inputTypes.QUALITY_PROFILE_SELECT}
          name="qualityProfileId"
          value={qualityProfileId}
          onChange={onInputChange}
        />
      </VirtualTableRowCell>

      <VirtualTableRowCell sx={{ flex: '0 1 400px', minWidth: 300 }}>
        <ImportSeriesSelectSeriesConnector
          id={id}
          onInputChange={onInputChange}
        />
      </VirtualTableRowCell>
    </>
  );
}

ImportSeriesRow.defaultsProps = {
  items: [],
};

export default ImportSeriesRow;
