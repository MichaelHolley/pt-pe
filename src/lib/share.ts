import { toISO } from './dateUtils'
import type { AppState } from './storage'
import { deserializeState, serializeState } from './storage'

const HASH_PREFIX = '#plan='

async function pipeThrough(
  bytes: BlobPart,
  transform: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const stream = new Blob([bytes]).stream().pipeThrough(transform)
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)

  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

function fromBase64Url(encoded: string): Uint8Array<ArrayBuffer> {
  const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

export async function createShareUrl(state: AppState): Promise<string> {
  const gzipped = await pipeThrough(
    serializeState(state),
    new CompressionStream('gzip'),
  )
  const { origin, pathname } = window.location

  return `${origin}${pathname}${HASH_PREFIX}${toBase64Url(gzipped)}`
}

/** Removes the plan from the address bar right away, so a reload doesn't ask again. */
export function takeSharedPlanFromHash(): string | null {
  const { hash, pathname, search } = window.location
  if (!hash.startsWith(HASH_PREFIX)) return null

  window.history.replaceState(window.history.state, '', pathname + search)
  return hash.slice(HASH_PREFIX.length)
}

export async function decodeSharedPlan(
  encoded: string,
): Promise<AppState | null> {
  try {
    const json = await pipeThrough(
      fromBase64Url(encoded),
      new DecompressionStream('gzip'),
    )
    return deserializeState(new TextDecoder().decode(json))
  } catch {
    return null
  }
}

export function downloadPlan(state: AppState): void {
  const blob = new Blob([serializeState(state)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `pd-planner-${toISO(new Date())}.json`
  link.click()

  URL.revokeObjectURL(url)
}

export async function readPlanFile(file: File): Promise<AppState | null> {
  return deserializeState(await file.text())
}
