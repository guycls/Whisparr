import React, { Component, SyntheticEvent } from 'react';
import IconButton from 'Components/Link/IconButton';
import RelativeDateCell from 'Components/Table/Cells/RelativeDateCell';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import TableRowButton from 'Components/Table/TableRowButton';
import { icons } from 'Helpers/Props';
import translate from 'Utilities/String/translate';

interface RecentFolderRowProps {
  folder: string;
  lastUsed: string;
  onPress(folder: string): void;
  onRemoveRecentFolderPress(folder: unknown): void;
}

class RecentFolderRow extends Component<RecentFolderRowProps> {
  //
  // Listeners

  onPress = () => {
    this.props.onPress(this.props.folder);
  };

  onRemovePress = (event: SyntheticEvent) => {
    event.stopPropagation();

    const { folder, onRemoveRecentFolderPress } = this.props;

    onRemoveRecentFolderPress(folder);
  };

  //
  // Render

  render() {
    const { folder, lastUsed } = this.props;

    return (
      <TableRowButton onPress={this.onPress}>
        <TableRowCell>{folder}</TableRowCell>

        <RelativeDateCell date={lastUsed} />

        <TableRowCell sx={{ width: 40 }}>
          <IconButton
            title={translate('Remove')}
            name={icons.REMOVE}
            onPress={this.onRemovePress}
          />
        </TableRowCell>
      </TableRowButton>
    );
  }
}

export default RecentFolderRow;
