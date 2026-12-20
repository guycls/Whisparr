import _ from 'lodash';
import React from 'react';
import getLanguageName from 'Utilities/String/getLanguageName';
import translate from 'Utilities/String/translate';
import * as mediaInfoTypes from './mediaInfoTypes';

function formatLanguages(languages?: string) {
  if (!languages) {
    return null;
  }

  const splitLanguages = _.uniq(languages.split('/')).map((l) => {
    const simpleLanguage = l.split('_')[0];

    if (simpleLanguage === 'und') {
      return translate('Unknown');
    }

    return getLanguageName(simpleLanguage);
  });

  if (splitLanguages.length > 3) {
    return (
      <span title={splitLanguages.join(', ')}>
        {splitLanguages.slice(0, 2).join(', ')}, {splitLanguages.length - 2}{' '}
        more
      </span>
    );
  }

  return <span>{splitLanguages.join(', ')}</span>;
}

interface MediaInfoProps {
  type: string;
  audioChannels?: number;
  audioCodec?: string;
  audioLanguages?: string;
  subtitles?: string;
  videoCodec?: string;
  videoDynamicRangeType?: string;
}

function MediaInfo(props: MediaInfoProps) {
  const {
    type,
    audioChannels,
    audioCodec,
    audioLanguages,
    subtitles,
    videoCodec,
    videoDynamicRangeType,
  } = props;

  if (type === mediaInfoTypes.AUDIO) {
    return (
      <span>
        {audioCodec ? audioCodec : ''}

        {audioCodec && audioChannels ? ' - ' : ''}

        {audioChannels ? audioChannels.toFixed(1) : ''}
      </span>
    );
  }

  if (type === mediaInfoTypes.AUDIO_LANGUAGES) {
    return formatLanguages(audioLanguages);
  }

  if (type === mediaInfoTypes.SUBTITLES) {
    return formatLanguages(subtitles);
  }

  if (type === mediaInfoTypes.VIDEO) {
    return <span>{videoCodec}</span>;
  }

  if (type === mediaInfoTypes.VIDEO_DYNAMIC_RANGE_TYPE) {
    return <span>{videoDynamicRangeType}</span>;
  }

  return null;
}

export default MediaInfo;
