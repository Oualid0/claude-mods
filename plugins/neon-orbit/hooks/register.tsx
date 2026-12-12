import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Near-black with Claude orange, made for dark mode only.
const { theme, problems } = makeColors({
  label: 'Neon orbit',
  only: 'dark',
  roles: { accent: '#ff8a5c', danger: '#ef5b5b', success: '#8fc480', warning: '#e0a84f', pro: '#b49cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#050406',
        'surface-1': '#0b090d',
        'surface-2': '#120f15',
        'surface-3': '#18141b',
        'text-primary': '#f2ece5',
        'text-secondary': '#c6bcb1',
        'text-muted': '#9a8f84',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'neon-orbit', glass: { blur: 0, tint: '#050406', opacity: 0.35 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'neon-orbit') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A small neon solar system, planets with soft trails circling an orange sun" />
  })
}
