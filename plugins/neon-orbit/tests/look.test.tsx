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

  on('theme.set', (_, e) => {
    look = e

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(look?.backdrop).toEqual({ scene: 'neon-orbit', glass: { blur: 0, tint: '#050406', opacity: 0.35 } })
  expect(look?.colors?.inputs.dark).toBeDefined()
  expect(look?.colors?.inputs.light).toBeUndefined()
})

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
