import { route } from './_router.js'

// Single serverless function for every /api/* request (vercel.json rewrites to it).
export default async function handler(req, res) {
  await route(req, res)
}
