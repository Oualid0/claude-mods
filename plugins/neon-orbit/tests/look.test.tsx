import { expect, test } from 'claude-code/testing'
import type { ThemeSetArgs } from 'claude-code'

import { SCENE } from '../hooks/scene'

const BACKDROP = {
  plugin: 'neon-orbit',
  component: 'Backdrop',
  props: { scene: 'neon-orbit', plugin: 'neon-orbit', glass: { blur: 0, opacity: 0.35 } },
} as const

test('the session start sets a dark look with the scene and no blur', async ($, on) => {
  let look: ThemeSetArgs | undefined

  on('session.surfaces', () => ({ value: ['desktop'] }))
  on('theme.set', (_, e) => {
    look = e

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(look?.backdrop).toEqual({ scene: 'neon-orbit', glass: { blur: 0, tint: '#040508', opacity: 0.35 } })
  expect(look?.colors?.inputs.dark).toBeDefined()
  expect(look?.colors?.inputs.light).toBeUndefined()
})

for (const [surface, messages] of [['terminal', []], ['desktop', ['not drawn']]] as const) {
  test(`an undrawn theme is reported ${messages.length} times on ${surface}`, async ($, on) => {
    const shown: unknown[] = []
    let sets = 0

    on('session.surfaces', () => ({ value: [surface] }))
    on('theme.set', () => {
      sets += 1

      return { value: { isDrawn: false, reason: 'not drawn' } }
    })
    on('ui.status', (_, e) => {
      shown.push(e.text)

      return { value: undefined }
    })
    on('session.start', (_, e) => ({ cwd: e.cwd }))

    await $.session.start({ cwd: '/', surface, isInteractive: true })

    expect(sets).toBe(1)
    expect(shown).toEqual([...messages])
  })
}

test('the backdrop draws the scene on desktop', async $ => {
  const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop' })
  const svg = await ui.find({ type: 'Svg' })

  expect(svg?.props.source).toBe(SCENE)
  await ui.unmount()
})

test('the scene stays well under the length the desktop app draws', () => {
  expect(SCENE.length).toBeLessThan(55_000)
  expect(SCENE).not.toMatch(/href|<image|CDATA/i)
})
