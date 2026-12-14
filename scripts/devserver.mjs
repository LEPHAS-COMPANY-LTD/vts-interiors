import http from 'node:http'
import { route } from '../api/_router.js'
const PORT = process.env.API_PORT || 3001
http.createServer(async (req, res) => {
  try { await route(req, res) } catch (err) {
    console.error(err); res.statusCode = 500; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ error: 'Server error' }))
  }
}).listen(PORT, () => console.log(`[dev api] http://localhost:${PORT}`))
