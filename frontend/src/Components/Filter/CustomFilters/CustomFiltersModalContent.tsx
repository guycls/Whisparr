import Box from '@mui/material/Box';
import React from 'react';
import { Error } from 'App/State/AppSectionState';
import { CustomFilter as CustomFilterModel } from 'App/State/AppState';
import Button from 'Components/Link/Button';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import sortByProp from 'Utilities/Array/sortByProp';
import translate from 'Utilities/String/translate';
import CustomFilter from './CustomFilter';

interface CustomFiltersModalContentProps {
  selectedFilterKey: string | number;
  customFilters: CustomFilterModel[];
  isDeleting: boolean;
  deleteError?: Error | null;
  dispatchDeleteCustomFilter(payload?: AnyObject): void;
  dispatchSetFilter(payload?: AnyObject): void;
  onAddCustomFilter: AnyFunction;
  onEditCustomFilter: AnyFunction;
  onModalClose(): void;
}

function CustomFiltersModalContent(props: CustomFiltersModalContentProps) {
  const {
    selectedFilterKey,
    customFilters,
    isDeleting,
    deleteError,
    dispatchDeleteCustomFilter,
    dispatchSetFilter,
    onAddCustomFilter,
    onEditCustomFilter,
    onModalClose,
  } = props;

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>{translate('CustomFilters')}</ModalHeader>

      <ModalBody>
        {customFilters
          // This returns a function instead of a number, so the filters keep their order
          .sort((a, b) => (sortByProp as AnyFunction)(a, b, 'label'))
          .map((customFilter) => {
            return (
              <CustomFilter
                key={customFilter.id}
                id={customFilter.id}
                label={customFilter.label}
                filters={customFilter.filters}
                selectedFilterKey={selectedFilterKey}
                isDeleting={isDeleting}
                deleteError={deleteError}
                dispatchSetFilter={dispatchSetFilter}
                dispatchDeleteCustomFilter={dispatchDeleteCustomFilter}
                onEditPress={onEditCustomFilter}
              />
            );
          })}

        <Box sx={{ mt: '15px' }}>
          <Button onPress={onAddCustomFilter}>
            {translate('AddCustomFilter')}
          </Button>
        </Box>
      </ModalBody>

      <ModalFooter>
        <Button onPress={onModalClose}>{translate('Close')}</Button>
      </ModalFooter>
    </ModalContent>
  );
}

export default CustomFiltersModalContent;
