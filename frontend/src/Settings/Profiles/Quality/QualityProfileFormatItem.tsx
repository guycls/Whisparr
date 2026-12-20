import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import NumberInput from 'Components/Form/NumberInput';
import { InputChanged } from 'typings/inputs';

const sxQualityProfileFormatItemContainer = (theme: Theme) => ({
  display: 'flex',
  padding: theme.spacing(0.5, 0),
  width: '100%',
});

const sxQualityProfileFormatItem = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'stretch',
  width: '100%',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: '4px',
  bgcolor: theme.palette.action.hover,
});

const sxFormatNameContainer = (theme: Theme) => ({
  display: 'flex',
  flexGrow: 1,
  mb: 0,
  ml: theme.spacing(1.75),
  width: '100%',
  fontWeight: 'normal',
  lineHeight: 30,
  cursor: 'text',
});

const sxFormatName = {
  display: 'flex',
  flexGrow: 1,
};

const sxScoreContainer = {
  display: 'flex',
  flexGrow: 0,
};

const sxScoreInput = {
  width: 100,
  height: 30,
  border: 'unset',
  borderRadius: 'unset',
  bgcolor: 'unset',
};

interface QualityProfileFormatItemProps {
  formatId: number;
  name: string;
  score: number;
  onScoreChange?(formatId: number, value: unknown): void;
}

class QualityProfileFormatItem extends Component<QualityProfileFormatItemProps> {
  static defaultProps = {
    // To handle the case score is deleted during edit
    score: 0,
  };

  //
  // Listeners

  onScoreChange = ({ value }: InputChanged) => {
    const { formatId } = this.props;

    this.props.onScoreChange?.(formatId, value);
  };

  //
  // Render

  render() {
    const { name, score } = this.props;

    return (
      <Box sx={sxQualityProfileFormatItemContainer}>
        <Box sx={sxQualityProfileFormatItem}>
          <Box sx={sxFormatNameContainer}>
            <Box sx={sxFormatName}>{name}</Box>
            <Box sx={[sxScoreContainer, sxScoreInput]}>
              <NumberInput
                name={name}
                value={score}
                onChange={this.onScoreChange}
              />
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }
}

export default QualityProfileFormatItem;
