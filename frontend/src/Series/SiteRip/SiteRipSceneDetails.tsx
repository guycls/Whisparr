import React, { useEffect, useState } from 'react';
import Episode from 'Episode/Episode';
import EpisodeSceneDetails from 'Episode/EpisodeSceneDetails';
import createAjaxRequest from 'Utilities/createAjaxRequest';

interface SiteRipSceneDetailsProps {
  seriesId: number;
  episode?: Episode;
}

function SiteRipSceneDetails(props: SiteRipSceneDetailsProps) {
  const { seriesId, episode } = props;
  const [images, setImages] = useState<Episode['images']>();

  const episodeId = episode?.id;
  const needsImages = !!episode && !episode.images;

  // Images are left out when the scenes of a site are loaded in bulk
  useEffect(() => {
    setImages(undefined);

    if (!needsImages) {
      return undefined;
    }

    const { request, abortRequest } = createAjaxRequest({
      url: `/episode/${episodeId}`,
    });

    let isCurrent = true;

    request.done((data: Episode) => {
      if (isCurrent) {
        setImages(data.images);
      }
    });

    return () => {
      isCurrent = false;
      abortRequest();
    };
  }, [episodeId, needsImages]);

  return (
    <EpisodeSceneDetails
      seriesId={seriesId}
      episodeId={episodeId}
      episode={
        episode && needsImages ? { ...episode, images: images ?? [] } : episode
      }
      className="site-rip-scene-details-root"
      scrollerClassName="site-rip-scene-details-scroller"
    />
  );
}

export default SiteRipSceneDetails;
