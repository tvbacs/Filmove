import React from 'react';
import { notFound } from 'next/navigation';
import { fetchRealMovieDetail } from '@/services/movieApi';
import { WatchPageContent } from '@/components/WatchPageContent';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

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

  // Parse episode number from "tap-1004.5" or "1004.5"
  const episodeNumber = parseFloat(epParam.replace('tap-', '')) || 1;
  const currentEp = movie.episodes.find((e) => e.episodeNumber === episodeNumber) || movie.episodes[0];
  const currentIndex = movie.episodes.findIndex((e) => e.episodeNumber === (currentEp?.episodeNumber ?? episodeNumber));
  const prevEpisode = currentIndex > 0 ? movie.episodes[currentIndex - 1] : undefined;
  const nextEpisode = currentIndex >= 0 && currentIndex < movie.episodes.length - 1 ? movie.episodes[currentIndex + 1] : undefined;

  return (
    <WatchPageContent
      movie={movie}
      currentEp={currentEp}
      episodeNumber={episodeNumber}
      prevEpisode={prevEpisode}
      nextEpisode={nextEpisode}
    />
  );
}
