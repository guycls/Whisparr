import React, { Component } from 'react';
import Link from 'Components/Link/Link';
import RelativeDateCell from 'Components/Table/Cells/RelativeDateCell';
import TableRowCell from 'Components/Table/Cells/TableRowCell';
import TableRow from 'Components/Table/TableRow';
import translate from 'Utilities/String/translate';

interface LogFilesTableRowProps {
  filename: string;
  lastWriteTime: string;
  downloadUrl: string;
}

class LogFilesTableRow extends Component<LogFilesTableRowProps> {
  //
  // Render

  render() {
    const { filename, lastWriteTime, downloadUrl } = this.props;

    return (
      <TableRow>
        <TableRowCell>{filename}</TableRowCell>

        <RelativeDateCell date={lastWriteTime} />

        <TableRowCell sx={{ width: 100 }}>
          <Link to={downloadUrl} target="_blank" noRouter={true}>
            {translate('Download')}
          </Link>
        </TableRowCell>
      </TableRow>
    );
  }
}

export default LogFilesTableRow;
