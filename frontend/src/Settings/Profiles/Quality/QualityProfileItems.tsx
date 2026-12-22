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
import { OnSizeChangeArguments } from './QualityProfileItemSize';

const sxEditButtons = (theme: Theme) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1.25),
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
  editSizes: boolean;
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
  onToggleEditSizesMode(): void;
  onSizeChange(sizes: OnSizeChangeArguments): void;
}

interface QualityProfileItemsState {
  qualitiesHeight: number;
  qualitiesHeightEditGroups: number;
  qualitiesHeightEditSizes: number;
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
      qualitiesHeightEditSizes: 0,
    };
  }

  //
  // Listeners

  onMeasure = ({ height }: { height: number }) => {
    if (this.props.editSizes) {
      this.setState({ qualitiesHeightEditSizes: height });
    } else if (this.props.editGroups) {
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

  onToggleEditSizesMode = () => {
    this.props.onToggleEditSizesMode();
  };

  //
  // Render

  render() {
    const {
      editGroups,
      editSizes,
      dropQualityIndex,
      dropPosition,
      qualityProfileItems,
      errors,
      warnings,
      ...otherProps
    } = this.props;

    const {
      qualitiesHeight,
      qualitiesHeightEditGroups,
      qualitiesHeightEditSizes,
    } = this.state;

    const isDragging = dropQualityIndex !== null;
    const isDraggingUp = isDragging && dropPosition === 'above';
    const isDraggingDown = isDragging && dropPosition === 'below';
    let minHeight = qualitiesHeight;

    if (editSizes) {
      minHeight = qualitiesHeightEditSizes;
    } else if (editGroups) {
      minHeight = qualitiesHeightEditGroups;
    }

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

          <Box sx={sxEditButtons}>
            <Button
              kind={kinds.PRIMARY}
              isDisabled={editSizes}
              onPress={this.onToggleEditGroupsMode}
            >
              <div>
                <Box sx={sxEditGroupsButtonIcon}>
                  <Icon name={editGroups ? icons.REORDER : icons.GROUP} />
                </Box>

                {editGroups
                  ? translate('DoneEditingGroups')
                  : translate('EditGroups')}
              </div>
            </Button>

            <Button
              kind={kinds.PRIMARY}
              isDisabled={editGroups}
              onPress={this.onToggleEditSizesMode}
            >
              <div>
                <Box sx={sxEditGroupsButtonIcon}>
                  <Icon name={editSizes ? icons.REORDER : icons.FILE} />
                </Box>

                {editSizes
                  ? translate('DoneEditingSizes')
                  : translate('EditSizes')}
              </div>
            </Button>
          </Box>

          {editSizes ? (
            <FormInputHelpText text={translate('QualityLimitsHelpText')} />
          ) : null}

          <Measure
            whitelist={['height']}
            includeMargin={false}
            onMeasure={this.onMeasure}
          >
            <Box style={{ minHeight: `${minHeight}px` }} sx={sxQualities}>
              {qualityProfileItems
                .map((item, index) => {
                  const { id, name, allowed, quality, items } = item;
                  const identifier = quality ? quality.id : id;

                  return (
                    <QualityProfileItemDragSource
                      key={identifier}
                      editGroups={editGroups}
                      editSizes={editSizes}
                      groupId={id}
                      qualityId={quality && quality.id}
                      name={quality ? quality.name : name}
                      allowed={allowed}
                      items={items}
                      minSize={item.minSize}
                      maxSize={item.maxSize}
                      preferredSize={item.preferredSize}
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
