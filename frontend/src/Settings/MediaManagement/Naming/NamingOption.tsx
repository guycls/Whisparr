import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import Icon from 'Components/Icon';
import Link from 'Components/Link/Link';
import { icons, sizes } from 'Helpers/Props';
import { Size } from 'Helpers/Props/sizes';

const sxOption = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'stretch',
  flexWrap: 'wrap',
  m: theme.spacing(0.375),
  border: `1px solid ${theme.palette.divider}`,
  '&:hover .naming-token': {
    bgcolor: theme.palette.action.hover,
  },
  '&:hover .naming-example': {
    bgcolor: theme.palette.action.selected,
  },
});

const sxSmall = (theme: Theme) => ({
  width: 480,
  [theme.breakpoints.down('md')]: {
    width: '100%',
  },
});

const sxLarge = {
  width: '100%',
};

const sxToken = (theme: Theme) => ({
  flex: '0 0 50%',
  padding: theme.spacing(0.75, 2),
  bgcolor: theme.palette.action.selected,
  fontFamily:
    '"Ubuntu Mono", Menlo, Monaco, Consolas, "Courier New", monospace',
  [theme.breakpoints.down('sm')]: {
    flex: '1 0 auto',
  },
});

const sxExample = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flex: '0 0 50%',
  padding: theme.spacing(0.75, 2),
  bgcolor: theme.palette.background.default,
  [theme.breakpoints.down('sm')]: {
    flex: '1 0 auto',
  },
});

const sxLower = {
  textTransform: 'lowercase',
};

const sxUpper = {
  textTransform: 'uppercase',
};

const sxFullFilename = {
  '& .naming-token, & .naming-example': {
    flex: '1 0 auto',
  },
};

interface NamingOptionProps {
  name?: string;
  value?: string;
  token: string;
  example: string;
  footNote: number;
  tokenSeparator: string;
  tokenCase: string;
  isFullFilename: boolean;
  size: Size;
  onPress(payload: { isFullFilename: boolean; tokenValue: string }): void;
}

class NamingOption extends Component<NamingOptionProps> {
  static defaultProps = {
    footNote: 0,
    size: sizes.SMALL,
    isFullFilename: false,
  };

  //
  // Listeners

  onPress = () => {
    const { token, tokenSeparator, tokenCase, isFullFilename, onPress } =
      this.props;

    let tokenValue = token;

    tokenValue = tokenValue.replace(/ /g, tokenSeparator);

    if (tokenCase === 'lower') {
      tokenValue = token.toLowerCase();
    } else if (tokenCase === 'upper') {
      tokenValue = token.toUpperCase();
    }

    onPress({ isFullFilename, tokenValue });
  };

  //
  // Render
  render() {
    const {
      token,
      tokenSeparator,
      example,
      footNote,
      tokenCase,
      isFullFilename,
      size,
    } = this.props;

    return (
      <Link onPress={this.onPress}>
        <Box
          sx={[
            sxOption,
            size === sizes.LARGE ? sxLarge : sxSmall,
            tokenCase === 'lower' && sxLower,
            tokenCase === 'upper' && sxUpper,
            isFullFilename && sxFullFilename,
          ]}
        >
          <Box className="naming-token" sx={sxToken}>
            {token.replace(/ /g, tokenSeparator)}
          </Box>

          <Box className="naming-example" sx={sxExample}>
            {example.replace(/ /g, tokenSeparator)}

            {footNote !== 0 && (
              <Box
                component="span"
                sx={(theme) => ({
                  p: '2px',
                  color: theme.palette.text.disabled,
                })}
              >
                <Icon name={icons.FOOTNOTE} />
              </Box>
            )}
          </Box>
        </Box>
      </Link>
    );
  }
}

export default NamingOption;
