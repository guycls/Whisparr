import Box from '@mui/material/Box';
import { Theme } from '@mui/material/styles';
import React from 'react';
import FieldSet from 'Components/FieldSet';
import Label from 'Components/Label';
import Button from 'Components/Link/Button';
import ModalBody from 'Components/Modal/ModalBody';
import ModalContent from 'Components/Modal/ModalContent';
import ModalFooter from 'Components/Modal/ModalFooter';
import ModalHeader from 'Components/Modal/ModalHeader';
import { kinds } from 'Helpers/Props';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import TagDetailsDelayProfile from './TagDetailsDelayProfile';

const sxRestriction = (theme: Theme) => ({
  mb: theme.spacing(0.625),
  pb: theme.spacing(0.625),
  borderBottom: `1px solid ${theme.palette.divider}`,
  '&:last-child': {
    m: 0,
    p: 0,
    borderBottom: 'none',
  },
});

const sxDeleteButton = {
  mr: 'auto',
};

interface TagDetailsModalContentProps {
  label: string;
  isTagUsed: boolean;
  series: AnyObject[];
  delayProfiles: AnyObject[];
  importLists: AnyObject[];
  notifications: AnyObject[];
  releaseProfiles: AnyObject[];
  indexers: AnyObject[];
  downloadClients: AnyObject[];
  autoTags: AnyObject[];
  onModalClose(): void;
  onDeleteTagPress(): void;
}

function TagDetailsModalContent(props: TagDetailsModalContentProps) {
  const {
    label,
    isTagUsed,
    series,
    delayProfiles,
    importLists,
    notifications,
    releaseProfiles,
    indexers,
    downloadClients,
    autoTags,
    onModalClose,
    onDeleteTagPress,
  } = props;

  return (
    <ModalContent onModalClose={onModalClose}>
      <ModalHeader>{translate('TagDetails', { label })}</ModalHeader>

      <ModalBody>
        {!isTagUsed && <div>{translate('TagIsNotUsedAndCanBeDeleted')}</div>}

        {series.length ? (
          <FieldSet legend={translate('Site')}>
            {series.map((item) => {
              return <div key={item.id}>{item.title}</div>;
            })}
          </FieldSet>
        ) : null}

        {delayProfiles.length ? (
          <FieldSet legend={translate('DelayProfile')}>
            {delayProfiles.map((item) => {
              const {
                id,
                preferredProtocol,
                enableUsenet,
                enableTorrent,
                usenetDelay,
                torrentDelay,
              } = item;

              return (
                <TagDetailsDelayProfile
                  key={id}
                  preferredProtocol={preferredProtocol}
                  enableUsenet={enableUsenet}
                  enableTorrent={enableTorrent}
                  usenetDelay={usenetDelay}
                  torrentDelay={torrentDelay}
                />
              );
            })}
          </FieldSet>
        ) : null}

        {notifications.length ? (
          <FieldSet legend={translate('Connections')}>
            {notifications.map((item) => {
              return <div key={item.id}>{item.name}</div>;
            })}
          </FieldSet>
        ) : null}

        {importLists.length ? (
          <FieldSet legend={translate('ImportLists')}>
            {importLists.map((item) => {
              return <div key={item.id}>{item.name}</div>;
            })}
          </FieldSet>
        ) : null}

        {releaseProfiles.length ? (
          <FieldSet legend={translate('ReleaseProfiles')}>
            {releaseProfiles.map((item) => {
              return (
                <Box key={item.id} sx={sxRestriction}>
                  <div>
                    {item.required.map((r: string) => {
                      return (
                        <Label key={r} kind={kinds.SUCCESS}>
                          {r}
                        </Label>
                      );
                    })}
                  </div>

                  <div>
                    {item.ignored.map((i: string) => {
                      return (
                        <Label key={i} kind={kinds.DANGER}>
                          {i}
                        </Label>
                      );
                    })}
                  </div>
                </Box>
              );
            })}
          </FieldSet>
        ) : null}

        {indexers.length ? (
          <FieldSet legend={translate('Indexers')}>
            {indexers.map((item) => {
              return <div key={item.id}>{item.name}</div>;
            })}
          </FieldSet>
        ) : null}

        {downloadClients.length ? (
          <FieldSet legend={translate('DownloadClients')}>
            {downloadClients.map((item) => {
              return <div key={item.id}>{item.name}</div>;
            })}
          </FieldSet>
        ) : null}

        {autoTags.length ? (
          <FieldSet legend={translate('AutoTagging')}>
            {autoTags.map((item) => {
              return <div key={item.id}>{item.name}</div>;
            })}
          </FieldSet>
        ) : null}
      </ModalBody>

      <ModalFooter>
        {
          <Box sx={sxDeleteButton}>
            <Button
              kind={kinds.DANGER}
              title={
                isTagUsed
                  ? translate('TagCannotBeDeletedWhileInUse')
                  : undefined
              }
              isDisabled={isTagUsed}
              onPress={onDeleteTagPress}
            >
              {translate('Delete')}
            </Button>
          </Box>
        }

        <Button onPress={onModalClose}>{translate('Close')}</Button>
      </ModalFooter>
    </ModalContent>
  );
}

export default TagDetailsModalContent;
