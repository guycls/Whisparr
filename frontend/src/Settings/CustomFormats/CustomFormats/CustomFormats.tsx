import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Card from 'Components/Card';
import FieldSet from 'Components/FieldSet';
import Icon from 'Components/Icon';
import PageSectionContent from 'Components/Page/PageSectionContent';
import { icons } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import CustomFormat from './CustomFormat';
import EditCustomFormatModalConnector from './EditCustomFormatModalConnector';

const sxCustomFormats = {
  display: 'flex',
  flexWrap: 'wrap',
};

const sxAddCustomFormat = (theme: Theme) => ({
  width: 300,
  m: theme.spacing(1.25),
});

const sxAddCustomFormatContent = (theme: Theme) => ({
  p: theme.spacing(1.25),
  bgcolor: theme.palette.action.hover,
  color: theme.palette.text.secondary,
  textAlign: 'center',
  fontSize: 45,
});

const sxCenter = (theme: Theme) => ({
  display: 'inline-block',
  pt: theme.spacing(0.625),
  px: theme.spacing(2.5),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 1,
  bgcolor: theme.palette.background.paper,
});

interface CustomFormatsProps {
  isFetching: boolean;
  error?: Error | null;
  isDeleting: boolean;
  items: AnyObject[];
  onConfirmDeleteCustomFormat(id: number): void;
  onCloneCustomFormatPress(id: number): void;
}

interface CustomFormatsState {
  isCustomFormatModalOpen: boolean;
  tagsFromId?: number;
}

class CustomFormats extends Component<CustomFormatsProps, CustomFormatsState> {
  //
  // Lifecycle

  constructor(props: CustomFormatsProps, context: unknown) {
    super(props, context);

    this.state = {
      isCustomFormatModalOpen: false,
      tagsFromId: undefined,
    };
  }

  //
  // Listeners

  onCloneCustomFormatPress = (id: number) => {
    this.props.onCloneCustomFormatPress(id);
    this.setState({
      isCustomFormatModalOpen: true,
      tagsFromId: id,
    });
  };

  onEditCustomFormatPress = () => {
    this.setState({ isCustomFormatModalOpen: true });
  };

  onModalClose = () => {
    this.setState({
      isCustomFormatModalOpen: false,
      tagsFromId: undefined,
    });
  };

  //
  // Render

  render() {
    const {
      items,
      isDeleting,
      onConfirmDeleteCustomFormat,
      onCloneCustomFormatPress,
      ...otherProps
    } = this.props;

    return (
      <FieldSet legend={translate('CustomFormats')}>
        <PageSectionContent
          errorMessage={translate('CustomFormatsLoadError')}
          {...otherProps}
        >
          <Box sx={sxCustomFormats}>
            {items.map((item) => {
              return (
                <CustomFormat
                  key={item.id}
                  {...(item as PropsOf<typeof CustomFormat>)}
                  isDeleting={isDeleting}
                  onConfirmDeleteCustomFormat={onConfirmDeleteCustomFormat}
                  onCloneCustomFormatPress={this.onCloneCustomFormatPress}
                />
              );
            })}

            <Box sx={sxAddCustomFormat}>
              <Card onPress={this.onEditCustomFormatPress}>
                <Box sx={sxAddCustomFormatContent}>
                  <Box sx={sxCenter}>
                    <Icon name={icons.ADD} size={45} />
                  </Box>
                </Box>
              </Card>
            </Box>
          </Box>

          <EditCustomFormatModalConnector
            isOpen={this.state.isCustomFormatModalOpen}
            tagsFromId={this.state.tagsFromId}
            onModalClose={this.onModalClose}
          />
        </PageSectionContent>
      </FieldSet>
    );
  }
}

export default CustomFormats;
