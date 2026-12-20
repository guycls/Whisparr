import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import _ from 'lodash';
import React, { Component } from 'react';
import FormGroup from 'Components/Form/FormGroup';
import FormInputHelpText from 'Components/Form/FormInputHelpText';
import FormLabel from 'Components/Form/FormLabel';
import InlineMarkdown from 'Components/Markdown/InlineMarkdown';
import { sizes } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import QualityProfileFormatItem from './QualityProfileFormatItem';

const sxFormats = (theme: Theme) => ({
  mt: theme.spacing(1.25),
  userSelect: 'none',
});

const sxHeaderContainer = {
  display: 'flex',
  fontWeight: 'bold',
  lineHeight: 35,
};

const sxHeaderTitle = {
  display: 'flex',
  flexGrow: 1,
};

const sxHeaderScore = (theme: Theme) => ({
  display: 'flex',
  flexGrow: 0,
  pl: theme.spacing(2),
  width: 100,
});

const sxAddCustomFormatMessage = (theme: Theme) => ({
  maxWidth: 550,
  color: theme.palette.text.secondary,
  textAlign: 'center',
  fontWeight: 300,
  fontSize: 20,
});

function calcOrder(profileFormatItems: AnyObject[]) {
  const items = profileFormatItems.reduce(
    (acc: AnyObject, cur: AnyObject, index: number) => {
      acc[cur.format] = index;
      return acc;
    },
    {}
  );

  return [...profileFormatItems]
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return a.name.localeCompare(b.name, undefined, { numeric: true });
    })
    .map((x) => items[x.format]);
}

interface QualityProfileFormatItemsProps {
  profileFormatItems: AnyObject[];
  errors: AnyObject[];
  warnings: AnyObject[];
  onQualityProfileFormatItemScoreChange(formatId: number, value: unknown): void;
}

interface QualityProfileFormatItemsState {
  order: AnyObject;
}

class QualityProfileFormatItems extends Component<
  QualityProfileFormatItemsProps,
  QualityProfileFormatItemsState
> {
  static defaultProps = {
    errors: [],
    warnings: [],
  };

  reorderItems = _.debounce(
    () => this.setState({ order: calcOrder(this.props.profileFormatItems) }),
    1000
  );

  //
  // Lifecycle

  constructor(props: QualityProfileFormatItemsProps, context: unknown) {
    super(props, context);

    this.state = {
      order: calcOrder(this.props.profileFormatItems),
    };
  }

  //
  // Listeners

  onScoreChange = (formatId: number, value: unknown) => {
    const { onQualityProfileFormatItemScoreChange } = this.props;

    onQualityProfileFormatItemScoreChange(formatId, value);
    this.reorderItems();
  };

  //
  // Render

  render() {
    const { profileFormatItems, errors, warnings } = this.props;

    const { order } = this.state;

    if (profileFormatItems.length < 1) {
      return (
        <Box sx={sxAddCustomFormatMessage}>
          <InlineMarkdown data={translate('WantMoreControlAddACustomFormat')} />
        </Box>
      );
    }

    return (
      <FormGroup size={sizes.EXTRA_SMALL}>
        <FormLabel size={sizes.SMALL}>{translate('CustomFormats')}</FormLabel>

        <div>
          <FormInputHelpText text={translate('CustomFormatHelpText')} />

          {errors.map((error, index) => {
            return (
              <FormInputHelpText
                key={index}
                text={error.message}
                isError={true}
                isCheckInput={false}
              />
            );
          })}

          {warnings.map((warning, index) => {
            return (
              <FormInputHelpText
                key={index}
                text={warning.message}
                isWarning={true}
                isCheckInput={false}
              />
            );
          })}

          <Box sx={sxFormats}>
            <Box sx={sxHeaderContainer}>
              <Box sx={sxHeaderTitle}>{translate('CustomFormat')}</Box>
              <Box sx={sxHeaderScore}>{translate('Score')}</Box>
            </Box>
            {order.map((index: number) => {
              const { format, name, score } = profileFormatItems[index];
              return (
                <QualityProfileFormatItem
                  key={format}
                  formatId={format}
                  name={name}
                  score={score}
                  onScoreChange={this.onScoreChange}
                />
              );
            })}
          </Box>
        </div>
      </FormGroup>
    );
  }
}

export default QualityProfileFormatItems;
