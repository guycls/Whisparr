import React, {
  Component,
  ComponentProps,
  Fragment,
  ReactElement,
  ReactNode,
} from 'react';
import Column from 'Components/Table/Column';
import TableOptionsModal from './TableOptionsModal';

interface TableOptionsModalWrapperProps
  extends Omit<
    JSX.LibraryManagedAttributes<
      typeof TableOptionsModal,
      ComponentProps<typeof TableOptionsModal>
    >,
    'isOpen' | 'onModalClose'
  > {
  columns: Column[];
  children: ReactNode;
}

interface TableOptionsModalWrapperState {
  isTableOptionsModalOpen: boolean;
}

class TableOptionsModalWrapper extends Component<
  TableOptionsModalWrapperProps,
  TableOptionsModalWrapperState
> {
  //
  // Lifecycle

  constructor(props: TableOptionsModalWrapperProps, context: unknown) {
    super(props, context);

    this.state = {
      isTableOptionsModalOpen: false,
    };
  }

  //
  // Listeners

  onTableOptionsPress = () => {
    this.setState({ isTableOptionsModalOpen: true });
  };

  onTableOptionsModalClose = () => {
    this.setState({ isTableOptionsModalOpen: false });
  };

  //
  // Render

  render() {
    const { columns, children, ...otherProps } = this.props;

    return (
      <Fragment>
        {React.cloneElement(children as ReactElement, {
          onPress: this.onTableOptionsPress,
        })}

        <TableOptionsModal
          {...otherProps}
          isOpen={this.state.isTableOptionsModalOpen}
          columns={columns}
          onModalClose={this.onTableOptionsModalClose}
        />
      </Fragment>
    );
  }
}

export default TableOptionsModalWrapper;
