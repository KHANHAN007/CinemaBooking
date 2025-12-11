const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'db.json');
const sqlOut = path.join(__dirname, '..', 'cloudflare', 'migrate_movie_genres.sql');

function ensureArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    // try JSON
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
    // try CSV
    return value.split(',').map(s => Number(s.trim())).filter(n => !Number.isNaN(n));
  }
  return [];
}

function main() {
  if (!fs.existsSync(dbPath)) {
    console.error('db.json not found at', dbPath);
    process.exit(1);
  }

  const raw = fs.readFileSync(dbPath, 'utf8');
  const db = JSON.parse(raw);

  db.movie_genres = db.movie_genres || [];
  const existingPairs = new Set(db.movie_genres.map(mg => `${mg.movieId}:${mg.genreId}`));
  let nextId = db.movie_genres.length ? Math.max(...db.movie_genres.map(mg => mg.id)) + 1 : 1;

  const sqlLines = [];

  if (!Array.isArray(db.movies)) {
    console.error('No movies array in db.json');
  } else {
    db.movies.forEach(movie => {
      const ids = ensureArray(movie.genreIds || movie.genre_ids);
      ids.forEach(genreId => {
        if (!genreId) return;
        const key = `${movie.id}:${genreId}`;
        if (!existingPairs.has(key)) {
          const createdAt = new Date().toISOString();
          const entry = { id: nextId++, movieId: movie.id, genreId: Number(genreId), createdAt };
          db.movie_genres.push(entry);
          existingPairs.add(key);
          sqlLines.push(
            `INSERT INTO movie_genres (movie_id, genre_id, created_at) VALUES (${movie.id}, ${Number(
              genreId
            )}, '${createdAt}');`
          );
        }
      });
    });
  }

  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
  fs.writeFileSync(sqlOut, sqlLines.join('\n') + (sqlLines.length ? '\n' : ''), 'utf8');

  console.log(`Migration complete. movie_genres entries added: ${sqlLines.length}`);
  console.log('Updated db.json at', dbPath);
  console.log('SQL file generated at', sqlOut);
}

main();
