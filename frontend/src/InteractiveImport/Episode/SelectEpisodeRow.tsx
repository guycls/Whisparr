import React, { Component } from 'react';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import TableSelectCell from 'Components/Table/Cells/TableSelectCell';
import TableRowButton from 'Components/Table/TableRowButton';
import { AnyObject } from 'typings/dynamic';
import { SelectStateInputProps } from 'typings/props';

interface SelectEpisodeRowProps {
  id: number;
  title: string;
  actors: AnyObject[];
  releaseDate?: string;
  isSelected?: boolean;
  onSelectedChange(change: SelectStateInputProps): void;
}

class SelectEpisodeRow extends Component<SelectEpisodeRowProps> {
  //
  // Listeners

  onPress = () => {
    const { id, isSelected } = this.props;

    this.props.onSelectedChange({ id, value: !isSelected });
  };

  //
  // Render

  render() {
    const { id, title, releaseDate, actors, isSelected, onSelectedChange } =
      this.props;

    const joinedPerformers = actors
      .map((a) => a.character)
      .slice(0, 4)
      .join(', ');

    return (
      <TableRowButton onPress={this.onPress}>
        <TableSelectCell
          id={id}
          isSelected={isSelected}
          onSelectedChange={onSelectedChange}
        />

        <TableRowCell>{title}</TableRowCell>

        <TableRowCell>
          <span title={joinedPerformers}>{joinedPerformers}</span>
        </TableRowCell>

        <TableRowCell>{releaseDate}</TableRowCell>
      </TableRowButton>
    );
  }
}

export default SelectEpisodeRow;
