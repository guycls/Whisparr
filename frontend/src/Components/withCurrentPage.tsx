import { History } from 'history';
import React, { ComponentProps, ComponentType } from 'react';
import { AnyValue } from 'typings/dynamic';

interface CurrentPageProps {
  history: History;
}

function withCurrentPage<C extends ComponentType<AnyValue>>(
  WrappedComponent: C
) {
  type OwnProps = Omit<
    JSX.LibraryManagedAttributes<C, ComponentProps<C>>,
    'useCurrentPage'
  >;

  // The props are checked through OwnProps, the spread below is not
  const Wrapped = WrappedComponent as ComponentType<AnyValue>;

  function CurrentPage(props: CurrentPageProps & OwnProps) {
    const { history } = props;

    return <Wrapped {...props} useCurrentPage={history.action === 'POP'} />;
  }

  return CurrentPage;
}

export default withCurrentPage;
