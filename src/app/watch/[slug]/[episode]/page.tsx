import React from 'react';
import { notFound } from 'next/navigation';
import { fetchRealMovieDetail } from '@/services/movieApi';
import { WatchPageContent } from '@/components/WatchPageContent';

export const dynamic = 'force-dynamic';

export default async function WatchPage({
  params,
}: {
  params: Promise<{ slug: string; episode: string }>;
}) {
  const { slug, episode: epParam } = await params;
  const movie = await fetchRealMovieDetail(slug);

  if (!movie) {
    notFound();
  }

  // Parse episode number from "tap-199" or "199"
  const episodeNumber = parseInt(epParam.replace('tap-', ''), 10) || 1;
  const currentEp = movie.episodes.find((e) => e.episodeNumber === episodeNumber) || movie.episodes[0];
  const nextEpisode = movie.episodes.find((e) => e.episodeNumber === episodeNumber + 1);

  return (
    <WatchPageContent
      movie={movie}
      currentEp={currentEp}
      episodeNumber={episodeNumber}
      nextEpisode={nextEpisode}
    />
  );
}
