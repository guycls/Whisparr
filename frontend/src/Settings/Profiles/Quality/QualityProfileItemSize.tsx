import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import { Theme } from '@mui/material/styles';
import React, { useCallback, useEffect, useState } from 'react';
import NumberInput from 'Components/Form/NumberInput';
import Label from 'Components/Label';
import Popover from 'Components/Tooltip/Popover';
import { kinds, tooltipPositions } from 'Helpers/Props';
import QualityDefinitionLimits from 'Settings/Quality/Definition/QualityDefinitionLimits';
import { InputChanged } from 'typings/inputs';
import formatBytes from 'Utilities/Number/formatBytes';
import roundNumber from 'Utilities/Number/roundNumber';
import translate from 'Utilities/String/translate';

// Sizes are in MiB per minute and match QualityDefinitionLimits on the server.
const MIN = 0;
const MAX = 1000;

// The slider uses a power scale so small sizes get more room.
const SLIDER_MAX = roundNumber(Math.pow(MAX, 1 / 1.1));
const SLIDER_STEP = 0.1;
const SLIDER_MIN_DISTANCE = 3;
const SLIDER_PREFERRED_MAX = SLIDER_MAX - SLIDER_MIN_DISTANCE;

// Floating point slack when comparing slider positions
const EPSILON = 0.001;

// A typed preferred or maximum size at or above these means no limit
const PREFERRED_INPUT_MAX = MAX - 5;

const sxSizeLimit = (theme: Theme) => ({
  flexGrow: 1,
  minWidth: 0,
  py: theme.spacing(0.5),
  pr: theme.spacing(1.5),
});

const sxSlider = {
  px: 1,
};

const sxSizes = {
  display: 'flex',
  justifyContent: 'space-between',
};

const sxInputs = (theme: Theme) => ({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  mt: theme.spacing(1),
});

const sxInput = (theme: Theme) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  '& input': {
    width: 80,
  },
});

export interface QualityProfileItemSizes {
  minSize: number | null;
  preferredSize: number | null;
  maxSize: number | null;
}

export interface OnSizeChangeArguments extends QualityProfileItemSizes {
  id: number;
}

interface QualityProfileItemSizeProps {
  id: number;
  minSize?: number | null;
  preferredSize?: number | null;
  maxSize?: number | null;
  onSizeChange(sizes: OnSizeChangeArguments): void;
}

function toSlider(value: number | null | undefined, defaultValue: number) {
  return value ? roundNumber(Math.pow(value, 1 / 1.1)) : defaultValue;
}

function fromSlider(value: number) {
  return roundNumber(Math.pow(value, 1.1));
}

function clamp(value: number) {
  return roundNumber(Math.min(Math.max(value, MIN), MAX));
}

function getSliderValues(
  minSize: number | null | undefined,
  preferredSize: number | null | undefined,
  maxSize: number | null | undefined
) {
  return [
    toSlider(minSize, MIN),
    toSlider(preferredSize, SLIDER_PREFERRED_MAX),
    toSlider(maxSize, SLIDER_MAX),
  ];
}

function perHour(bytes: number) {
  return `${formatBytes(bytes * 60)}/${translate('HourShorthand')}`;
}

function QualityProfileItemSize(props: QualityProfileItemSizeProps) {
  const { id, minSize = null, preferredSize = null, maxSize = null } = props;
  const { onSizeChange } = props;

  const [sliderValues, setSliderValues] = useState(() =>
    getSliderValues(minSize, preferredSize, maxSize)
  );

  // Follow sizes typed into the inputs or loaded with the profile
  useEffect(() => {
    setSliderValues(getSliderValues(minSize, preferredSize, maxSize));
  }, [minSize, preferredSize, maxSize]);

  const handleSliderChange = useCallback(
    (_event: Event, value: number | number[]) => {
      const [sliderMin, sliderPreferred, sliderMax] = value as number[];

      if (
        sliderPreferred - sliderMin < SLIDER_MIN_DISTANCE - EPSILON ||
        sliderMax - sliderPreferred < SLIDER_MIN_DISTANCE - EPSILON
      ) {
        return;
      }

      setSliderValues([sliderMin, sliderPreferred, sliderMax]);

      onSizeChange({
        id,
        minSize: fromSlider(sliderMin),
        preferredSize:
          sliderPreferred >= SLIDER_PREFERRED_MAX - EPSILON
            ? null
            : fromSlider(sliderPreferred),
        maxSize:
          sliderMax >= SLIDER_MAX - EPSILON ? null : fromSlider(sliderMax),
      });
    },
    [id, onSizeChange]
  );

  const handleMinSizeChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      onSizeChange({
        id,
        minSize: clamp(value ?? MIN),
        preferredSize,
        maxSize,
      });
    },
    [id, preferredSize, maxSize, onSizeChange]
  );

  const handlePreferredSizeChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      onSizeChange({
        id,
        minSize,
        preferredSize:
          value == null || value >= PREFERRED_INPUT_MAX ? null : clamp(value),
        maxSize,
      });
    },
    [id, minSize, maxSize, onSizeChange]
  );

  const handleMaxSizeChange = useCallback(
    ({ value }: InputChanged<number | null>) => {
      onSizeChange({
        id,
        minSize,
        preferredSize,
        maxSize: value == null || value >= MAX ? null : clamp(value),
      });
    },
    [id, minSize, preferredSize, onSizeChange]
  );

  const minBytes = (minSize ?? 0) * 1024 * 1024;
  const preferredBytes = (preferredSize ?? 0) * 1024 * 1024;
  const maxBytes = (maxSize ?? 0) * 1024 * 1024;

  return (
    <Box sx={sxSizeLimit}>
      <Box sx={sxSlider}>
        <Slider
          size="small"
          min={MIN}
          max={SLIDER_MAX}
          step={SLIDER_STEP}
          disableSwap={true}
          value={sliderValues}
          onChange={handleSliderChange}
        />
      </Box>

      <Box sx={sxSizes}>
        <div>
          <Popover
            anchor={<Label kind={kinds.INFO}>{perHour(minBytes)}</Label>}
            title={translate('MinimumLimits')}
            body={
              <QualityDefinitionLimits
                bytes={minBytes}
                message={translate('NoMinimumForAnyRuntime')}
              />
            }
            position={tooltipPositions.BOTTOM}
          />
        </div>

        <div>
          <Popover
            anchor={
              <Label kind={kinds.SUCCESS}>
                {preferredBytes
                  ? perHour(preferredBytes)
                  : translate('Unlimited')}
              </Label>
            }
            title={translate('PreferredSize')}
            body={
              <QualityDefinitionLimits
                bytes={preferredBytes}
                message={translate('NoLimitForAnyRuntime')}
              />
            }
            position={tooltipPositions.BOTTOM}
          />
        </div>

        <div>
          <Popover
            anchor={
              <Label kind={kinds.WARNING}>
                {maxBytes ? perHour(maxBytes) : translate('Unlimited')}
              </Label>
            }
            title={translate('MaximumLimits')}
            body={
              <QualityDefinitionLimits
                bytes={maxBytes}
                message={translate('NoLimitForAnyRuntime')}
              />
            }
            position={tooltipPositions.BOTTOM}
          />
        </div>
      </Box>

      <Box sx={sxInputs}>
        <Box sx={sxInput}>
          <NumberInput
            name={`${id}.minSize`}
            value={minSize ?? MIN}
            min={MIN}
            max={MAX}
            step={0.1}
            isFloat={true}
            onChange={handleMinSizeChange}
          />
          <Label kind={kinds.INFO}>
            {translate('Minimum')} MiB/{translate('MinuteShorthand')}
          </Label>
        </Box>

        <Box sx={sxInput}>
          <NumberInput
            name={`${id}.preferredSize`}
            value={preferredSize ?? PREFERRED_INPUT_MAX}
            min={MIN}
            max={MAX}
            step={0.1}
            isFloat={true}
            onChange={handlePreferredSizeChange}
          />
          <Label kind={kinds.SUCCESS}>
            {translate('Preferred')} MiB/{translate('MinuteShorthand')}
          </Label>
        </Box>

        <Box sx={sxInput}>
          <NumberInput
            name={`${id}.maxSize`}
            value={maxSize ?? MAX}
            min={MIN}
            max={MAX}
            step={0.1}
            isFloat={true}
            onChange={handleMaxSizeChange}
          />
          <Label kind={kinds.WARNING}>
            {translate('Maximum')} MiB/{translate('MinuteShorthand')}
          </Label>
        </Box>
      </Box>
    </Box>
  );
}

export default QualityProfileItemSize;
