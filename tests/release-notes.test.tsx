import test from 'node:test'
import assert from 'node:assert/strict'
import {
  analyzeFiles,
  classifyCommit,
  parseChangeset,
  renderReleaseNotes,
} from '../scripts/release-notes.mjs'

test('release notes parse changesets with package bumps and site-only guidance', () => {
  const changeset = parseChangeset(`---
'@websoft9/tokens': minor
"@websoft9/styles": patch
---

Add context tokens. Check nested sections.`)
  assert.deepEqual(changeset?.packages, [
    { name: '@websoft9/tokens', bump: 'minor' },
    { name: '@websoft9/styles', bump: 'patch' },
  ])
  assert.equal(changeset?.body, 'Add context tokens. Check nested sections.')
  assert.deepEqual(
    parseChangeset(`---
---

Marketing sections are guidance only.`)?.packages,
    [],
  )
  assert.equal(parseChangeset('---\n---\n'), null)
})

test('release notes organize changed files and classify commits by area', () => {
  const files = [
    'docs/marketing/foundations/colors.mdx',
    'apps/docs/app/MarketingComponentSamples.tsx',
    'docs/brand/primitives/colors.mdx',
    'packages/tokens/design.json',
    'tests/docs.spec.ts',
  ]
  const areas = analyzeFiles(files)
  assert.ok(areas.find((area) => area.details.includes('Marketing UI foundations')))
  assert.ok(areas.find((area) => area.details.includes('Marketing UI examples')))
  assert.ok(areas.find((area) => area.details.includes('Brand primitives')))
  assert.ok(areas.find((area) => area.details.includes('@websoft9/tokens')))
  assert.equal(classifyCommit({ subject: 'Improve marketing ui', files }), 'marketing')
  assert.equal(
    classifyCommit({
      subject: 'Rename Rackit to Deckplane',
      files: [
        'README.md',
        'docs/brand/index.mdx',
        'apps/docs/app/navigation.ts',
        'scripts/build.mjs',
        'specs/architecture.md',
      ],
    }),
    'project',
  )
  assert.equal(classifyCommit({ subject: 'Fix CI error', files }), 'fixes')
})

test('release notes combine changesets, commit analysis and release metadata', () => {
  const notes = renderReleaseNotes({
    tag: 'v0.2.0',
    previousTag: 'v0.1.2',
    notes: 'Highlights for reviewers.',
    source: 'abcdef123456',
    run: '123',
    repo: 'Websoft9/deckplane',
    server: 'https://github.com',
    commits: [
      {
        sha: 'a'.repeat(40),
        short: 'aaaaaaa',
        subject: 'improve marketing ui',
        body: '',
        files: [
          { status: 'M', path: 'docs/marketing/components/index.mdx' },
          { status: 'M', path: 'apps/docs/app/MarketingComponentSamples.tsx' },
        ],
      },
      {
        sha: 'b'.repeat(40),
        short: 'bbbbbbb',
        subject: 'Fix ci error',
        body: '',
        files: [{ status: 'M', path: 'apps/docs/app/site.css' }],
      },
    ],
    changesets: [
      {
        file: '.changeset/type.md',
        packages: [{ name: '@websoft9/styles', bump: 'patch' }],
        body: 'Align typography roles with the Brand guide.',
      },
      {
        file: '.changeset/site.md',
        packages: [],
        body: 'Marketing sections are guidance only.',
      },
    ],
    packages: [
      ['@websoft9/styles', '0.2.0'],
      ['@websoft9/tokens', '0.2.0'],
    ],
  })
  assert.ok(notes.startsWith('Highlights for reviewers.\n\n## Summary\n\n'))
  assert.match(notes, /This release includes 2 commits since `v0\.1\.2` and 2 changesets/)
  assert.match(notes, /## Packages and contracts/)
  assert.match(notes, /### `@websoft9\/styles` \(patch\)/)
  assert.match(notes, /Align typography roles with the Brand guide\./)
  assert.match(notes, /## Guidance changes/)
  assert.match(notes, /Marketing sections are guidance only\./)
  assert.match(notes, /## Marketing UI/)
  assert.match(
    notes,
    /\*\*Improve Marketing UI\*\* — marketing UI components and marketing UI examples\./,
  )
  assert.match(notes, /\[aaaaaaa\]\(https:\/\/github\.com\/Websoft9\/deckplane\/commit\/a{40}\)/)
  assert.match(notes, /## Fixes and maintenance/)
  assert.match(notes, /- Source: \[`abcdef123456`\]/)
  assert.match(notes, /- Verified build: \[workflow run\]/)
  assert.match(notes, /- Compare: \[`v0\.1\.2\.\.\.v0\.2\.0`\]/)
  assert.match(notes, /- `@websoft9\/tokens` `0\.2\.0`/)
})
