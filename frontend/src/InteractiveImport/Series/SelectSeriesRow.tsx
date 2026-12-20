import React, { Component } from 'react';
import Label from 'Components/Label';
import VirtualTableRowCell from 'Components/Table/Cells/VirtualTableRowCell';
import Column from 'Components/Table/Column';

const cellSx = {
  display: 'flex',
  alignItems: 'center',
};

interface SelectSeriesRowProps {
  id: number;
  title: string;
  tvdbId: number;
  imdbId?: string;
  year: number;
  columns?: Column[];
  onSeriesSelect(id: number): void;
}

class SelectSeriesRow extends Component<SelectSeriesRowProps> {
  //
  // Listeners

  onPress = () => {
    this.props.onSeriesSelect(this.props.id);
  };

  //
  // Render

  render() {
    return (
      <>
        <VirtualTableRowCell sx={{ ...cellSx, flex: '4 0 140px' }}>
          {this.props.title}
        </VirtualTableRowCell>

        <VirtualTableRowCell sx={{ ...cellSx, flex: '0 0 70px' }}>
          {this.props.year}
        </VirtualTableRowCell>

        <VirtualTableRowCell sx={{ ...cellSx, flex: '0 0 110px' }}>
          <Label>{this.props.tvdbId}</Label>
        </VirtualTableRowCell>
      </>
    );
  }
}

export default SelectSeriesRow;
