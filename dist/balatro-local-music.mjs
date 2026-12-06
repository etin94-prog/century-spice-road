const preference = 'balatro-local-music-allowed'
let database
let track
let player
let objectUrl
let inRun = false
let settings
let playbackIssue = ''
let playRequest

function setPlaybackIssue(issue) {
 if (playbackIssue === issue) return
 playbackIssue = issue
 document.dispatchEvent(new Event('personal-music-state'))
}

function openDatabase() {
 if (!database) database = new Promise((resolve, reject) => {
  const request = indexedDB.open('balatro-local-music', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('music')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
 }).catch(error => {
  database = undefined
  throw error
 })
 return database
}

async function access(mode, operation) {
 const db = await openDatabase()
 return new Promise((resolve, reject) => {
  const tx = db.transaction('music', mode)
  const request = operation(tx.objectStore('music'))
  tx.oncomplete = () => resolve(request.result)
  tx.onabort = () => reject(tx.error)
 })
}

export const musicReady = access('readonly', store => store.get('track')).then(
 value => { track = value },
 () => {}
)

async function verifier(password, salt) {
 const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
 const bits = await crypto.subtle.deriveBits({name:'PBKDF2', salt, iterations:210000, hash:'SHA-256'}, key, 256)
 return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2,'0')).join('')
}

export function personalMusicState() {
 return {configured:!!track, unlocked:!!track && localStorage.getItem(preference) === track.id}
}

export async function savePersonalMusic(file, password) {
 const salt = crypto.getRandomValues(new Uint8Array(16))
 const next = {file, salt, id:crypto.randomUUID(), verifier:await verifier(password, salt)}
 await access('readwrite', store => store.put(next, 'track'))
 lockPersonalMusic()
 track = next
}

export async function preparePersonalMusicUnlock(password) {
 const candidate = track
 const matches = !!candidate && await verifier(password, candidate.salt) === candidate.verifier
 return () => {
  if (!matches || track !== candidate) {
   lockPersonalMusic()
   return false
  }
  localStorage.setItem(preference, candidate.id)
  setPlaybackIssue('')
  updatePersonalMusic(inRun, settings, true)
  return true
 }
}

export function lockPersonalMusic() {
 localStorage.removeItem(preference)
 player?.pause()
 if (objectUrl) URL.revokeObjectURL(objectUrl)
 player = objectUrl = undefined
 playRequest = undefined
 setPlaybackIssue('')
}

export async function removePersonalMusic() {
 await access('readwrite', store => store.delete('track'))
 lockPersonalMusic()
 track = undefined
}

export function personalMusicPlaying() {
 return !!player && !player.paused && player.readyState >= 2 && !playbackIssue
}

export function personalMusicIssue() {
 return inRun && settings?.music && personalMusicState().unlocked ? playbackIssue : ''
}

export function updatePersonalMusic(playing, options, userGesture = false) {
 inRun = playing
 settings = options
 if (!inRun || !settings?.music || document.hidden || !personalMusicState().unlocked) {
  player?.pause()
  return
 }
 if (playbackIssue === 'file' || (playbackIssue === 'gesture' && !userGesture)) return
 if (!player) {
  objectUrl = URL.createObjectURL(track.file)
  player = new Audio(objectUrl)
  player.loop = true
  const media = player
  media.addEventListener('error', () => {
   if (player === media) setPlaybackIssue('file')
  })
 }
 player.volume = (settings.musicVolume ?? 80) / 100
 if (!player.paused || playRequest) return
 const media = player
 // Keep play() synchronous with the retry button's click for mobile Safari.
 playRequest = media.play().then(() => {
  if (player === media) setPlaybackIssue('')
 }, error => {
  if (player !== media || error.name === 'AbortError') return
  setPlaybackIssue(error.name === 'NotAllowedError' ? 'gesture' : 'file')
 }).finally(() => {
  if (player === media) playRequest = undefined
 })
}

document.addEventListener('visibilitychange', () => updatePersonalMusic(inRun, settings))
