import Box from '@mui/material/Box';
import React from 'react';
import { Error } from 'App/State/AppSectionState';
import getErrorMessage from 'Utilities/Object/getErrorMessage';
import translate from 'Utilities/String/translate';

interface ErrorPageProps {
  version: string;
  isLocalStorageSupported: boolean;
  translationsError?: Error | null;
  seriesError?: Error | null;
  customFiltersError?: Error | null;
  tagsError?: Error | null;
  qualityProfilesError?: Error | null;
  uiSettingsError?: Error | null;
  systemStatusError?: Error | null;
}

function ErrorPage(props: ErrorPageProps) {
  const {
    version,
    isLocalStorageSupported,
    translationsError,
    seriesError,
    customFiltersError,
    tagsError,
    qualityProfilesError,
    uiSettingsError,
    systemStatusError,
  } = props;

  let errorMessage: string | undefined = translate('FailedToLoadWhisparr');

  if (!isLocalStorageSupported) {
    errorMessage = translate('LocalStorageIsNotSupported');
  } else if (translationsError) {
    errorMessage = getErrorMessage(
      translationsError,
      translate('FailedToLoadTranslationsFromApi')
    );
  } else if (seriesError) {
    errorMessage = getErrorMessage(
      seriesError,
      translate('FailedToLoadSeriesFromApi')
    );
  } else if (customFiltersError) {
    errorMessage = getErrorMessage(
      customFiltersError,
      translate('FailedToLoadCustomFiltersFromApi')
    );
  } else if (tagsError) {
    errorMessage = getErrorMessage(
      tagsError,
      translate('FailedToLoadTagsFromApi')
    );
  } else if (qualityProfilesError) {
    errorMessage = getErrorMessage(
      qualityProfilesError,
      translate('FailedToLoadQualityProfilesFromApi')
    );
  } else if (uiSettingsError) {
    errorMessage = getErrorMessage(
      uiSettingsError,
      translate('FailedToLoadUiSettingsFromApi')
    );
  } else if (systemStatusError) {
    // uiSettingsError is always empty here, systemStatusError was probably meant
    errorMessage = getErrorMessage(
      uiSettingsError as unknown as Error,
      translate('FailedToLoadSystemStatusFromApi')
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        mt: '20px',
        textAlign: 'center',
        fontSize: 20,
        '@media (max-width: 768px)': {
          flexGrow: 1,
          height: 'initial',
        },
      }}
    >
      <div>{errorMessage}</div>

      <Box sx={{ mt: '20px', fontSize: 16 }}>
        {translate('VersionNumber', { version })}
      </Box>
    </Box>
  );
}

export default ErrorPage;
