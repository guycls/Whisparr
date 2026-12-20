import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import Button from 'Components/Link/Button';
import Link from 'Components/Link/Link';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import AddSpecificationItem from './AddSpecificationItem';

const sxSpecifications = {
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'wrap',
};

interface AddSpecificationModalContentProps {
  isSchemaFetching: boolean;
  isSchemaPopulated: boolean;
  schemaError?: Error | null;
  schema: AnyObject[];
  onSpecificationSelect: AnyFunction;
  onModalClose(): void;
}

class AddSpecificationModalContent extends Component<AddSpecificationModalContentProps> {
  //
  // Render

  render() {
    const {
      isSchemaFetching,
      isSchemaPopulated,
      schemaError,
      schema,
      onSpecificationSelect,
      onModalClose,
    } = this.props;

    return (
      <ModalContent onModalClose={onModalClose}>
        <ModalHeader>Add Condition</ModalHeader>

        <ModalBody>
          {isSchemaFetching && <LoadingIndicator />}

          {!isSchemaFetching && !!schemaError && (
            <div>{translate('AddConditionError')}</div>
          )}

          {isSchemaPopulated && !schemaError && (
            <div>
              <Alert kind={kinds.INFO}>
                <div>{translate('SupportedCustomConditions')}</div>
                <div>
                  {translate('VisitTheWikiForMoreDetails')}
                  <Link to="https://wiki.servarr.com/whisparr/settings#custom-formats-2">
                    {translate('Wiki')}
                  </Link>
                </div>
              </Alert>

              <Box sx={sxSpecifications}>
                {schema.map((specification) => {
                  return (
                    <AddSpecificationItem
                      key={specification.implementation}
                      {...(specification as PropsOf<
                        typeof AddSpecificationItem
                      >)}
                      onSpecificationSelect={onSpecificationSelect}
                    />
                  );
                })}
              </Box>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button onPress={onModalClose}>{translate('Close')}</Button>
        </ModalFooter>
      </ModalContent>
    );
  }
}

export default AddSpecificationModalContent;
