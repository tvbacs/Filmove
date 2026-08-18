import React from 'react';
import { notFound } from 'next/navigation';
import { getMoviesByGenre } from '@/data/movies';
import { fetchRealMoviesList } from '@/services/movieApi';
import { MovieCard } from '@/components/MovieCard';
import { Movie } from '@/types/movie';
import { Compass } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

const genreNamesMap: Record<string, string> = {
  'tu-tien': 'Tu Tiên',
  'huyen-huyen': 'Huyền Huyễn',
  'khoa-huyen': 'Khoa Huyễn',
  'kiem-hiep': 'Kiếm Hiệp',
  'trung-sinh': 'Trùng Sinh',
  'nien-phien': 'Niên Phiên',
  'hanh-dong': 'Hành Động',
  'isekai': 'Isekai / Chuyển Sinh',
  'phep-thuat': 'Phép Thuật',
  'hai-huoc': 'Hài Hước',
  'tinh-cam': 'Tình Cảm',
  'trinh-tham': 'Trinh Thám / Bí Ẩn',
};

export default async function GenrePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const genreName = genreNamesMap[slug] || slug.replace('-', ' ');

  // Tải danh sách phim thật từ API và kết hợp với local database
  const res = await fetchRealMoviesList('all', 1, 40);
  const apiMatched = res.movies.filter((m) =>
    m.genres?.some((g) => g.toLowerCase().includes(genreName.toLowerCase()) || genreName.toLowerCase().includes(g.toLowerCase())) ||
    m.title.toLowerCase().includes(genreName.toLowerCase()) ||
    m.overview?.toLowerCase().includes(genreName.toLowerCase())
  );
  const localMovies = getMoviesByGenre(genreName);

  const movieMap = new Map<string, Movie>();
  [...apiMatched, ...localMovies, ...res.movies.slice(0, 16)].forEach((m) => {
    if (!movieMap.has(m.slug)) movieMap.set(m.slug, m);
  });
  const movies = [...movieMap.values()];

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: '20px',
        marginBottom: '32px',
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 16px rgba(245, 158, 11, 0.45)',
        }}>
          <Compass size={22} color="#000" />
        </div>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, color: '#fff', textTransform: 'uppercase' }}>
            Thể Loại: {genreName}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Danh sách các bộ phim thuộc thể loại {genreName} ({movies.length} Phim)
          </p>
        </div>
      </div>

      {movies.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border-subtle)',
          color: 'var(--text-muted)',
          fontSize: '14px',
        }}>
          Hiện chưa có phim nào trong thể loại này.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '18px',
        }}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
