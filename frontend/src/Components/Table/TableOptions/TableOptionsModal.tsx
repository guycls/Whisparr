import _ from 'lodash';
import React, { Component, ElementType } from 'react';
import { DndProvider } from 'react-dnd-multi-backend';
import HTML5toTouch from 'react-dnd-multi-backend/dist/esm/HTML5toTouch';
import Form from 'Components/Form/Form';
import FormGroup from 'Components/Form/FormGroup';
import FormInputGroup from 'Components/Form/FormInputGroup';
import FormInputHelpText from 'Components/Form/FormInputHelpText';
import FormLabel from 'Components/Form/FormLabel';
import Button from 'Components/Link/Button';
import Modal from 'Components/Modal/Modal';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import Column from 'Components/Table/Column';
import { inputTypes } from 'Helpers/Props';
import { InputChanged } from 'typings/inputs';
import { TableOptionsChangePayload } from 'typings/Table';
import translate from 'Utilities/String/translate';
import TableOptionsColumn from './TableOptionsColumn';
import TableOptionsColumnDragPreview from './TableOptionsColumnDragPreview';
import TableOptionsColumnDragSource from './TableOptionsColumnDragSource';

interface TableOptionsModalProps {
  isOpen: boolean;
  columns: Column[];
  pageSize?: number;
  maxPageSize?: number;
  canModifyColumns: boolean;
  optionsComponent?: ElementType;
  onTableOptionChange(payload: TableOptionsChangePayload): void;
  onModalClose(): void;
}

interface TableOptionsModalState {
  hasPageSize: boolean;
  pageSize?: number;
  pageSizeError: string | null;
  dragIndex: number | null;
  dropIndex: number | null;
}

class TableOptionsModal extends Component<
  TableOptionsModalProps,
  TableOptionsModalState
> {
  static defaultProps = {
    canModifyColumns: true,
  };

  //
  // Lifecycle

  constructor(props: TableOptionsModalProps, context: unknown) {
    super(props, context);

    this.state = {
      hasPageSize: !!props.pageSize,
      pageSize: props.pageSize,
      pageSizeError: null,
      dragIndex: null,
      dropIndex: null,
    };
  }

  componentDidUpdate(prevProps: TableOptionsModalProps) {
    if (prevProps.pageSize !== this.state.pageSize) {
      this.setState({ pageSize: this.props.pageSize });
    }
  }

  //
  // Listeners

  onPageSizeChange = ({ value }: InputChanged<number>) => {
    let pageSizeError = null;
    const maxPageSize = this.props.maxPageSize ?? 250;

    if (value < 5) {
      pageSizeError = translate('TablePageSizeMinimum', { minimumValue: '5' });
    } else if (value > maxPageSize) {
      pageSizeError = translate('TablePageSizeMaximum', {
        maximumValue: `${maxPageSize}`,
      });
    } else {
      this.props.onTableOptionChange({ pageSize: value });
    }

    this.setState({
      pageSize: value,
      pageSizeError,
    });
  };

  onVisibleChange = ({ name, value }: InputChanged) => {
    const columns = _.cloneDeep(this.props.columns);

    const column = _.find(columns, { name }) as Column;
    column.isVisible = value;

    this.props.onTableOptionChange({ columns });
  };

  onColumnDragMove = (dragIndex: number, dropIndex: number) => {
    if (
      this.state.dragIndex !== dragIndex ||
      this.state.dropIndex !== dropIndex
    ) {
      this.setState({
        dragIndex,
        dropIndex,
      });
    }
  };

  onColumnDragEnd = (_item: { id: string }, didDrop: boolean) => {
    const { dragIndex, dropIndex } = this.state;

    if (didDrop && dropIndex !== null) {
      const columns = _.cloneDeep(this.props.columns);
      const items = columns.splice(dragIndex as number, 1);
      columns.splice(dropIndex, 0, items[0]);

      this.props.onTableOptionChange({ columns });
    }

    this.setState({
      dragIndex: null,
      dropIndex: null,
    });
  };

  //
  // Render

  render() {
    const {
      isOpen,
      columns,
      canModifyColumns,
      optionsComponent: OptionsComponent,
      onTableOptionChange,
      onModalClose,
    } = this.props;

    const { hasPageSize, pageSize, pageSizeError, dragIndex, dropIndex } =
      this.state;

    const isDragging = dropIndex !== null;
    const isDraggingUp = isDragging && dropIndex < (dragIndex as number);
    const isDraggingDown = isDragging && dropIndex > (dragIndex as number);

    return (
      <DndProvider options={HTML5toTouch}>
        <Modal isOpen={isOpen} onModalClose={onModalClose}>
          {isOpen ? (
            <ModalContent onModalClose={onModalClose}>
              <ModalHeader>{translate('TableOptions')}</ModalHeader>

              <ModalBody>
                <Form>
                  {hasPageSize ? (
                    <FormGroup>
                      <FormLabel>{translate('TablePageSize')}</FormLabel>

                      <FormInputGroup
                        type={inputTypes.NUMBER}
                        name="pageSize"
                        value={pageSize || 0}
                        helpText={translate('TablePageSizeHelpText')}
                        errors={
                          pageSizeError
                            ? [{ message: pageSizeError }]
                            : undefined
                        }
                        onChange={this.onPageSizeChange}
                      />
                    </FormGroup>
                  ) : null}

                  {OptionsComponent ? (
                    <OptionsComponent
                      onTableOptionChange={onTableOptionChange}
                    />
                  ) : null}

                  {canModifyColumns ? (
                    <FormGroup>
                      <FormLabel>{translate('TableColumns')}</FormLabel>

                      <div>
                        <FormInputHelpText
                          text={translate('TableColumnsHelpText')}
                        />

                        <div
                          style={{
                            marginTop: 10,
                            width: '100%',
                            userSelect: 'none',
                          }}
                        >
                          {columns.map((column, index) => {
                            const {
                              name,
                              label,
                              columnLabel,
                              isVisible,
                              isModifiable,
                            } = column;

                            if (isModifiable !== false) {
                              return (
                                <TableOptionsColumnDragSource
                                  key={name}
                                  name={name}
                                  label={columnLabel || label}
                                  isVisible={isVisible}
                                  isModifiable={true}
                                  index={index}
                                  isDragging={isDragging}
                                  isDraggingUp={isDraggingUp}
                                  isDraggingDown={isDraggingDown}
                                  onVisibleChange={this.onVisibleChange}
                                  onColumnDragMove={this.onColumnDragMove}
                                  onColumnDragEnd={this.onColumnDragEnd}
                                />
                              );
                            }

                            return (
                              <TableOptionsColumn
                                key={name}
                                name={name}
                                label={columnLabel || label}
                                isVisible={isVisible}
                                index={index}
                                isModifiable={false}
                                onVisibleChange={this.onVisibleChange}
                              />
                            );
                          })}

                          <TableOptionsColumnDragPreview />
                        </div>
                      </div>
                    </FormGroup>
                  ) : null}
                </Form>
              </ModalBody>
              <ModalFooter>
                <Button onPress={onModalClose}>{translate('Close')}</Button>
              </ModalFooter>
            </ModalContent>
          ) : null}
        </Modal>
      </DndProvider>
    );
  }
}

export default TableOptionsModal;
