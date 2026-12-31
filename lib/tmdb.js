const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMG_POSTER = "https://image.tmdb.org/t/p/w500";
const TMDB_IMG_BACKDROP = "https://image.tmdb.org/t/p/original";
const TMDB_IMG_THUMB = "https://image.tmdb.org/t/p/w500";

const GANTI_TEKS_JIKA_POSTER_DUMMY = false;

export function isPosterDummy(url) {
  return !url || url.trim() === "" || url.includes("placehold.co");
}

function isJudulDummy(judul) {
  return /^film\s*contoh/i.test((judul || "").trim());
}

async function fetchTMDB(endpoint) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return null;

  const sep = endpoint.includes("?") ? "&" : "?";
  try {
    const res = await fetch(
      `${TMDB_BASE}${endpoint}${sep}api_key=${apiKey}&language=id-ID`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function ambilPopulerTMDB(page = 1) {
  const halaman = Math.max(1, Math.min(Number(page) || 1, 20));
  const data = await fetchTMDB(`/movie/popular?page=${halaman}`);
  return {
    results: data?.results || [],
    page: data?.page || halaman,
    totalPages: Math.min(data?.total_pages || 1, 20),
    totalResults: data?.total_results || 0,
  };
}

export async function ambilNowPlayingTMDB() {
  const [nowPlaying, popular] = await Promise.all([
    fetchTMDB("/movie/now_playing?page=1"),
    fetchTMDB("/movie/popular?page=1"),
  ]);

  const gabungan = [
    ...(nowPlaying?.results || []),
    ...(popular?.results || []),
  ];

  const unik = new Map();
  for (const m of gabungan) {
    if (!unik.has(m.id) && m.poster_path) {
      unik.set(m.id, m);
    }
  }

  return Array.from(unik.values()).sort((a, b) => {
    const skorA = (a.backdrop_path ? 2 : 0) + (a.overview ? 1 : 0);
    const skorB = (b.backdrop_path ? 2 : 0) + (b.overview ? 1 : 0);
    return skorB - skorA;
  });
}

async function cariSatuFilmTMDB(judul) {
  if (!judul || isJudulDummy(judul)) return null;
  const data = await fetchTMDB(
    `/search/movie?query=${encodeURIComponent(judul)}&page=1`,
  );
  const hasil = data?.results || [];
  return hasil.find((m) => m.poster_path) || hasil[0] || null;
}

function gabungDataFilm(film, tmdb) {
  if (!tmdb) {
    return {
      ...film,
      backdropUrl: null,
      thumbUrl: film.posterUrl || null,
      tmdbRating: null,
      tahunRilis: null,
    };
  }

  const dummy = isPosterDummy(film.posterUrl) || isJudulDummy(film.judul);
  const posterTmdb = tmdb.poster_path
    ? `${TMDB_IMG_POSTER}${tmdb.poster_path}`
    : null;
  const backdropTmdb = tmdb.backdrop_path
    ? `${TMDB_IMG_BACKDROP}${tmdb.backdrop_path}`
    : null;
  const thumbTmdb = tmdb.backdrop_path
    ? `${TMDB_IMG_THUMB}${tmdb.backdrop_path}`
    : posterTmdb;

  const sinopsisKosong = !film.sinopsis || film.sinopsis.trim().length < 20;

  return {
    ...film,
    judul:
      dummy && GANTI_TEKS_JIKA_POSTER_DUMMY && tmdb.title
        ? tmdb.title
        : film.judul,
    sinopsis:
      (sinopsisKosong || (dummy && GANTI_TEKS_JIKA_POSTER_DUMMY)) &&
      tmdb.overview
        ? tmdb.overview
        : film.sinopsis,
    posterUrl: dummy && posterTmdb ? posterTmdb : film.posterUrl,
    backdropUrl: backdropTmdb,
    thumbUrl: thumbTmdb || film.posterUrl,
    tmdbRating: tmdb.vote_average ? Number(tmdb.vote_average.toFixed(1)) : null,
    tahunRilis: tmdb.release_date ? tmdb.release_date.slice(0, 4) : null,
  };
}

export async function perkayaDaftarFilmTMDB(films) {
  if (!films || films.length === 0) return [];
  const poolFallback = await ambilNowPlayingTMDB();
  if (poolFallback.length === 0) {
    return films.map((f) => gabungDataFilm(f, null));
  }

  return Promise.all(
    films.map(async (film) => {
      const cocok = await cariSatuFilmTMDB(film.judul);
      const fallback = poolFallback[film.id % poolFallback.length];
      return gabungDataFilm(film, cocok || fallback);
    }),
  );
}

export async function perkayaSatuFilmTMDB(film) {
  if (!film) return null;
  const [cocok, poolFallback] = await Promise.all([
    cariSatuFilmTMDB(film.judul),
    ambilNowPlayingTMDB(),
  ]);
  const fallback =
    poolFallback.length > 0
      ? poolFallback[film.id % poolFallback.length]
      : null;
  return gabungDataFilm(film, cocok || fallback);
}