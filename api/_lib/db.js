import pg from 'pg'

// Return DATE columns as plain 'YYYY-MM-DD' strings (no timezone shift).
pg.types.setTypeParser(1082, (v) => v)

let pool

export function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) throw new Error('DATABASE_URL is not set')
    pool = new pg.Pool({
      connectionString,
      ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
      max: 3,
    })
  }
  return pool
}

export async function query(text, params) {
  return getPool().query(text, params)
}
