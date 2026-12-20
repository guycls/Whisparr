import Box from '@mui/material/Box';
import React, { Component } from 'react';
import SeriesMonitoringOptionsPopoverContent from 'AddSeries/SeriesMonitoringOptionsPopoverContent';
import { Error } from 'App/State/AppSectionState';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormLabel from 'Components/Form/FormLabel';
import Icon from 'Components/Icon';
import Button from 'Components/Link/Button';
import SpinnerButton from 'Components/Link/SpinnerButton';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import Popover from 'Components/Tooltip/Popover';
import { icons, inputTypes, tooltipPositions } from 'Helpers/Props';
import { InputChanged } from 'typings/inputs';
import translate from 'Utilities/String/translate';

const NO_CHANGE = 'noChange';

interface MonitoringOptionsModalContentProps {
  seriesId: number;
  saveError?: Error | null;
  isSaving: boolean;
  onInputChange(change: InputChanged): void;
  onSavePress(payload: { monitor: string }): void;
  onModalClose(): void;
}

interface MonitoringOptionsModalContentState {
  monitor: string;
}

class MonitoringOptionsModalContent extends Component<
  MonitoringOptionsModalContentProps,
  MonitoringOptionsModalContentState
> {
  static defaultProps = {
    isSaving: false,
  };

  //
  // Lifecycle

  constructor(props: MonitoringOptionsModalContentProps, context: unknown) {
    super(props, context);

    this.state = {
      monitor: NO_CHANGE,
    };
  }

  componentDidUpdate(prevProps: MonitoringOptionsModalContentProps) {
    const { isSaving, saveError } = this.props;

    if (prevProps.isSaving && !isSaving && !saveError) {
      this.setState({
        monitor: NO_CHANGE,
      });
    }
  }

  onInputChange = ({ name, value }: InputChanged) => {
    this.setState({
      [name]: value,
    } as unknown as MonitoringOptionsModalContentState);
  };

  //
  // Listeners

  onSavePress = () => {
    const { onSavePress } = this.props;
    const { monitor } = this.state;

    if (monitor !== NO_CHANGE) {
      onSavePress({ monitor });
    }
  };

  //
  // Render

  render() {
    const { isSaving, onInputChange, onModalClose, ...otherProps } = this.props;

    const { monitor } = this.state;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>{translate('MonitorSite')}</ModalHeader>

        <ModalBody>
          <Form {...otherProps}>
            <FormGroup>
              <FormLabel>
                {translate('Monitoring')}

                <Popover
                  anchor={
                    <Box
                      component="span"
                      sx={{ ml: 1, display: 'inline-flex' }}
                    >
                      <Icon name={icons.INFO} />
                    </Box>
                  }
                  title={translate('MonitoringOptions')}
                  body={<SeriesMonitoringOptionsPopoverContent />}
                  position={tooltipPositions.RIGHT}
                />
              </FormLabel>

              <FormInputGroup
                type={inputTypes.MONITOR_EPISODES_SELECT}
                name="monitor"
                value={monitor}
                includeNoChange={true}
                onChange={this.onInputChange}
              />
            </FormGroup>
          </Form>
        </ModalBody>

        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Cancel')}</Button>

          <SpinnerButton isSpinning={isSaving} onPress={this.onSavePress}>
            {translate('Save')}
          </SpinnerButton>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default MonitoringOptionsModalContent;
