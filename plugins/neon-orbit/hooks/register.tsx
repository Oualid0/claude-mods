import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Near-black with a turquoise accent and purple, made for dark mode only.
const { theme, problems } = makeColors({
  label: 'Neon orbit',
  only: 'dark',
  roles: { accent: '#14d3dc', danger: '#ef5b5b', success: '#8fc480', warning: '#e0a84f', pro: '#a35cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#040508',
        'surface-1': '#090b0f',
        'surface-2': '#0f1116',
        'surface-3': '#14161c',
        'text-primary': '#f0f2f5',
        'text-secondary': '#babdc6',
        'text-muted': '#8c8f99',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'neon-orbit', glass: { blur: 0, tint: '#040508', opacity: 0.35 } },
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

    return <Svg source={SCENE} alt="A small neon solar system, planets with soft trails circling a turquoise sun on orbits that fade from turquoise to purple" />
  })
}
