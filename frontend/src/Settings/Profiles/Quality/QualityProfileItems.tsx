import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React, { Component } from 'react';
import FormGroup from 'Components/Form/FormGroup';
import FormInputHelpText from 'Components/Form/FormInputHelpText';
import FormLabel from 'Components/Form/FormLabel';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import Measure from 'Components/Measure';
import { icons, kinds, sizes } from 'Helpers/Props';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import QualityProfileItemDragPreview from './QualityProfileItemDragPreview';
import QualityProfileItemDragSource from './QualityProfileItemDragSource';

const sxEditGroupsButton = (theme: Theme) => ({
  mt: theme.spacing(1.25),
});

const sxEditGroupsButtonIcon = (theme: Theme) => ({
  mr: theme.spacing(1),
});

const sxQualities = (theme: Theme) => ({
  mt: theme.spacing(1.25),
  transition: 'min-height 200ms',
  userSelect: 'none',
});

interface QualityProfileItemsProps {
  editGroups: boolean;
  dragQualityIndex?: string | null;
  dropQualityIndex?: string | null;
  dropPosition?: string | null;
  onCreateGroupPress?(qualityId: number): void;
  onDeleteGroupPress?(groupId: number): void;
  onQualityProfileItemAllowedChange: AnyFunction;
  onItemGroupAllowedChange?: AnyFunction;
  onItemGroupNameChange?: AnyFunction;
  onQualityProfileItemDragMove: AnyFunction;
  onQualityProfileItemDragEnd(didDrop: boolean): void;
  qualityProfileItems: AnyObject[];
  errors: AnyObject[];
  warnings: AnyObject[];
  onToggleEditGroupsMode(): void;
}

interface QualityProfileItemsState {
  qualitiesHeight: number;
  qualitiesHeightEditGroups: number;
}

class QualityProfileItems extends Component<
  QualityProfileItemsProps,
  QualityProfileItemsState
> {
  static defaultProps = {
    errors: [],
    warnings: [],
  };

  //
  // Lifecycle

  constructor(props: QualityProfileItemsProps, context: unknown) {
    super(props, context);

    this.state = {
      qualitiesHeight: 0,
      qualitiesHeightEditGroups: 0,
    };
  }

  //
  // Listeners

  onMeasure = ({ height }: { height: number }) => {
    if (this.props.editGroups) {
      this.setState({
        qualitiesHeightEditGroups: height,
      });
    } else {
      this.setState({ qualitiesHeight: height });
    }
  };

  onToggleEditGroupsMode = () => {
    this.props.onToggleEditGroupsMode();
  };

  //
  // Render

  render() {
    const {
      editGroups,
      dropQualityIndex,
      dropPosition,
      qualityProfileItems,
      errors,
      warnings,
      ...otherProps
    } = this.props;

    const { qualitiesHeight, qualitiesHeightEditGroups } = this.state;

    const isDragging = dropQualityIndex !== null;
    const isDraggingUp = isDragging && dropPosition === 'above';
    const isDraggingDown = isDragging && dropPosition === 'below';
    const minHeight = editGroups ? qualitiesHeightEditGroups : qualitiesHeight;

    return (
      <FormGroup size={sizes.EXTRA_SMALL}>
        <FormLabel size={sizes.SMALL}>{translate('Qualities')}</FormLabel>

        <div>
          <FormInputHelpText text={translate('QualitiesHelpText')} />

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

          <Box sx={sxEditGroupsButton}>
            <Button kind={kinds.PRIMARY} onPress={this.onToggleEditGroupsMode}>
              <div>
                <Box sx={sxEditGroupsButtonIcon}>
                  <Icon name={editGroups ? icons.REORDER : icons.GROUP} />
                </Box>

                {editGroups
                  ? translate('DoneEditingGroups')
                  : translate('EditGroups')}
              </div>
            </Button>
          </Box>

          <Measure
            whitelist={['height']}
            includeMargin={false}
            onMeasure={this.onMeasure}
          >
            <Box style={{ minHeight: `${minHeight}px` }} sx={sxQualities}>
              {qualityProfileItems
                .map(({ id, name, allowed, quality, items }, index) => {
                  const identifier = quality ? quality.id : id;

                  return (
                    <QualityProfileItemDragSource
                      key={identifier}
                      editGroups={editGroups}
                      groupId={id}
                      qualityId={quality && quality.id}
                      name={quality ? quality.name : name}
                      allowed={allowed}
                      items={items}
                      qualityIndex={`${index + 1}`}
                      isInGroup={false}
                      isDragging={isDragging}
                      isDraggingUp={isDraggingUp}
                      isDraggingDown={isDraggingDown}
                      {...otherProps}
                    />
                  );
                })
                .reverse()}

              <QualityProfileItemDragPreview />
            </Box>
          </Measure>
        </div>
      </FormGroup>
    );
  }
}

export default QualityProfileItems;
