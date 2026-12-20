import React, { ReactNode } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import { kinds } from 'Helpers/Props';

interface PageSectionContentProps {
  isFetching: boolean;
  isPopulated?: boolean;
  error?: Error | null;
  errorMessage: string;
  children: ReactNode;
}

function PageSectionContent(props: PageSectionContentProps) {
  const { isFetching, isPopulated, error, errorMessage, children } = props;

  if (isFetching) {
    return <LoadingIndicator />;
  } else if (!isFetching && !!error) {
    return <Alert kind={kinds.DANGER}>{errorMessage}</Alert>;
  } else if (isPopulated && !error) {
    return <div>{children}</div>;
  }

  return null;
}

export default PageSectionContent;
