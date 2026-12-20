import Typography from '@mui/material/Typography';
import React, { Component } from 'react';
import InlineMarkdown from 'Components/Markdown/InlineMarkdown';

interface UpdateChangesProps {
  title: string;
  changes: string[];
}

class UpdateChanges extends Component<UpdateChangesProps> {
  //
  // Render

  render() {
    const { title, changes } = this.props;

    if (changes.length === 0) {
      return null;
    }

    return (
      <div>
        <Typography sx={{ mt: '10px', fontSize: 16 }}>{title}</Typography>
        <ul>
          {changes.map((change, index) => {
            return (
              <li key={index}>
                <InlineMarkdown data={change} />
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
}

export default UpdateChanges;
