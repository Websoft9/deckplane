export type ReleaseFile = { status?: string; path: string }
export type ReleaseCommit = {
  sha: string
  short: string
  subject: string
  body?: string
  files: (ReleaseFile | string)[]
}
export type Changeset = {
  file?: string
  packages: { name: string; bump: 'major' | 'minor' | 'patch' }[]
  body: string
}
export function humanizeSubject(subject: string): string
export function parseChangeset(text: string): Changeset | null
export function analyzeFiles(
  files: (ReleaseFile | string)[],
): { category: string; total: number; details: string[] }[]
export function classifyCommit(commit: Pick<ReleaseCommit, 'subject' | 'files'>): string
export function renderReleaseNotes(input: {
  tag: string
  previousTag?: string
  commits: ReleaseCommit[]
  changesets: Changeset[]
  packages?: [string, string][]
  source?: string
  run?: string
  repo?: string
  server?: string
  notes?: string
}): string
export function buildReleaseNotes(argv?: string[]): string
