import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import React, { SyntheticEvent, useCallback } from 'react';
import Icon from 'Components/Icon';
import { icons } from 'Helpers/Props';

const SNACKBAR_ICON_PX = 18;
const SNACKBAR_STEP_PX = 44;

function getIconName(name: string, type: string) {
  switch (name) {
    case 'ApplicationUpdate':
      return icons.RESTART;
    case 'Backup':
      return icons.BACKUP;
    case 'CheckHealth':
      return icons.HEALTH;
    case 'EpisodeSearch':
      return icons.SEARCH;
    case 'Housekeeping':
      return icons.HOUSEKEEPING;
    case 'RefreshSeries':
      return icons.REFRESH;
    case 'RssSync':
      return icons.RSS;
    case 'SeasonSearch':
      return icons.SEARCH;
    case 'SeriesSearch':
      return icons.SEARCH;
    case 'UpdateSceneMapping':
      return icons.REFRESH;
    case 'Notification':
      if (type === 'warning') {
        return icons.WARNING;
      }

      if (type === 'success') {
        return icons.CHECK_CIRCLE;
      }

      if (type === 'info') {
        return icons.INFO;
      }

      return icons.DANGER;
    default:
      return icons.SPINNER;
  }
}

function getSeverity(type: string) {
  switch (type) {
    case 'error':
    case 'info':
    case 'success':
    case 'warning':
      return type;
    default:
      return 'info';
  }
}

interface MessageProps {
  name: string;
  message: string;
  type: string;
  hideAfter: number;
  index: number;
  onClose(): void;
}

function Message(props: MessageProps) {
  const { name, message, type, hideAfter, index, onClose } = props;

  const handleSnackbarClose = useCallback(
    (_event: SyntheticEvent, reason: string) => {
      if (reason === 'clickaway') {
        return;
      }

      onClose();
    },
    [onClose]
  );

  const bottomOffset = 24 + index * SNACKBAR_STEP_PX;

  return (
    <Snackbar
      open={true}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      autoHideDuration={hideAfter > 0 ? hideAfter * 1000 : null}
      onClose={handleSnackbarClose}
      sx={{
        '&&': {
          bottom: `${bottomOffset}px`,
        },
      }}
    >
      <Alert
        severity={getSeverity(type)}
        variant="filled"
        icon={
          <Icon
            name={getIconName(name, type)}
            title={name}
            size={SNACKBAR_ICON_PX}
          />
        }
        onClose={onClose}
        sx={{
          alignItems: 'center',
          py: 0,
          pl: 1.25,
          pr: 0.5,
          '& .MuiAlert-icon': {
            alignItems: 'center',
            mr: 1,
            py: 0,
            opacity: 1,
            '& span': {
              display: 'flex',
              lineHeight: 0,
            },
          },
          '& .MuiAlert-message': {
            py: '6px',
            overflowWrap: 'anywhere',
          },
          '& .MuiAlert-action': {
            alignItems: 'center',
            py: 0,
            pl: 0.5,
            mr: 0,
          },
          '& .MuiAlert-action .MuiIconButton-root': {
            p: 0.5,
          },
          '& .MuiAlert-icon svg, & .MuiAlert-action svg': {
            fontSize: SNACKBAR_ICON_PX,
            width: SNACKBAR_ICON_PX,
            height: SNACKBAR_ICON_PX,
          },
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}

export default Message;
