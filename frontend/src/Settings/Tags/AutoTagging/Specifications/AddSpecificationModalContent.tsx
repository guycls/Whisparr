import Box from '@mui/material/Box';
import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AppState from 'App/State/AppState';
import Alert from 'Components/Alert';
import Button from 'Components/Link/Button';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import {
  fetchAutoTaggingSpecificationSchema,
  selectAutoTaggingSpecificationSchema,
} from 'Store/Actions/settingsActions';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import AddSpecificationItem from './AddSpecificationItem';

const sxSpecifications = {
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'wrap',
};

interface AddSpecificationModalContentProps {
  onModalClose(options?: AnyObject): void;
}

export default function AddSpecificationModalContent(
  props: AddSpecificationModalContentProps
) {
  const { onModalClose } = props;

  const { isSchemaFetching, isSchemaPopulated, schemaError, schema } =
    useSelector((state: AppState) => state.settings.autoTaggingSpecifications);

  const dispatch = useDispatch();

  const onSpecificationSelect = useCallback(
    ({ implementation, name }: { implementation: string; name: string }) => {
      dispatch(
        selectAutoTaggingSpecificationSchema({
          implementation,
          presetName: name,
        })
      );
      onModalClose({ specificationSelected: true });
    },
    [dispatch, onModalClose]
  );

  useEffect(() => {
    dispatch(fetchAutoTaggingSpecificationSchema());
  }, [dispatch]);

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>{translate('AddCondition')}</ModalHeader>

      <ModalBody>
        {isSchemaFetching ? <LoadingIndicator /> : null}

        {!isSchemaFetching && !!schemaError ? (
          <div>{translate('AddConditionError')}</div>
        ) : null}

        {isSchemaPopulated && !schemaError ? (
          <div>
            <Alert kind={kinds.INFO}>
              <div>{translate('SupportedAutoTaggingProperties')}</div>
            </Alert>

            <Box sx={sxSpecifications}>
              {schema.map((specification: AnyObject) => {
                return (
                  <AddSpecificationItem
                    key={specification.implementation}
                    {...(specification as PropsOf<typeof AddSpecificationItem>)}
                    onSpecificationSelect={onSpecificationSelect}
                  />
                );
              })}
            </Box>
          </div>
        ) : null}
      </ModalBody>

      <ModalFooter>
        <Button onPress={onModalClose}>{translate('Close')}</Button>
      </ModalFooter>
    </ModalContent>
  );
}
