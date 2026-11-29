import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createInitialState } from './seedData.js'

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'trusthire-data')
  : path.join(process.cwd(), 'api', 'data')

const DB_PATH = path.join(DATA_DIR, 'trusthire_db.json')

let memoryFallback = null

export function loadDb() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    if (!fs.existsSync(DB_PATH)) {
      const seed = createInitialState()
      fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8')
      memoryFallback = seed
      return seed
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8')
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.offers)) {
      throw new Error('Invalid DB')
    }
    memoryFallback = parsed
    return parsed
  } catch {
    if (!memoryFallback) memoryFallback = createInitialState()
    return memoryFallback
  }
}

export function saveDb(state) {
  memoryFallback = state
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf-8')
  } catch {
    // Keep memoryFallback if filesystem is read-only
  }
}

export function resetDb() {
  const fresh = createInitialState()
  saveDb(fresh)
  return fresh
}
