import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import Card from 'Components/Card';
import Label from 'Components/Label';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import EditMetadataModalConnector from './EditMetadataModalConnector';

const sxMetadata = (theme: Theme) => ({
  width: 290,
  m: theme.spacing(1.25),
});

const sxName = (theme: Theme) => ({
  mb: theme.spacing(2.5),
  fontWeight: 300,
  fontSize: 24,
});

const sxSection = (theme: Theme) => ({
  mt: theme.spacing(1.25),
});

interface MetadataProps {
  id: number;
  name: string;
  enable: boolean;
  fields: AnyObject[];
}

interface MetadataState {
  isEditMetadataModalOpen: boolean;
}

class Metadata extends Component<MetadataProps, MetadataState> {
  //
  // Lifecycle

  constructor(props: MetadataProps, context: unknown) {
    super(props, context);

    this.state = {
      isEditMetadataModalOpen: false,
    };
  }

  //
  // Listeners

  onEditMetadataPress = () => {
    this.setState({ isEditMetadataModalOpen: true });
  };

  onEditMetadataModalClose = () => {
    this.setState({ isEditMetadataModalOpen: false });
  };

  //
  // Render

  render() {
    const { id, name, enable, fields } = this.props;

    const metadataFields: AnyObject[] = [];
    const imageFields: AnyObject[] = [];

    fields.forEach((field) => {
      if (field.section === 'metadata') {
        metadataFields.push(field);
      } else {
        imageFields.push(field);
      }
    });

    return (
      <Box sx={sxMetadata}>
        <Card overlayContent={true} onPress={this.onEditMetadataPress}>
          <Box sx={sxName}>{name}</Box>

          <div>
            {enable ? (
              <Label kind={kinds.SUCCESS}>{translate('Enabled')}</Label>
            ) : (
              <Label kind={kinds.DISABLED} outline={true}>
                {translate('Disabled')}
              </Label>
            )}
          </div>

          {enable && !!metadataFields.length && (
            <div>
              <Box sx={sxSection}>{translate('Metadata')}</Box>

              {metadataFields.map((field) => {
                if (!field.value) {
                  return null;
                }

                return (
                  <Label key={field.label} kind={kinds.SUCCESS}>
                    {field.label}
                  </Label>
                );
              })}
            </div>
          )}

          {enable && !!imageFields.length && (
            <div>
              <Box sx={sxSection}>{translate('Images')}</Box>

              {imageFields.map((field) => {
                if (!field.value) {
                  return null;
                }

                return (
                  <Label key={field.label} kind={kinds.SUCCESS}>
                    {field.label}
                  </Label>
                );
              })}
            </div>
          )}

          <EditMetadataModalConnector
            id={id}
            isOpen={this.state.isEditMetadataModalOpen}
            onModalClose={this.onEditMetadataModalClose}
          />
        </Card>
      </Box>
    );
  }
}

export default Metadata;
