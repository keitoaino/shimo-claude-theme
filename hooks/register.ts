import type { Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'

// Values from Shimo src/tokens.json. Surfaces 1 to 3 sit between `background` and `panel`
// because the app needs a ladder of grays where Shimo has two opaque surfaces.
const made = makeColors({
  label: 'Shimo',
  roles: { accent: '#007aff', danger: '#e03131', success: '#2f9e44', warning: '#f08c00', pro: '#bf5af2' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f2f5f8',
        'surface-1': '#f8fafc',
        'surface-2': '#ffffff',
        'surface-3': '#ffffff',
        'text-primary': '#18202a',
        'text-secondary': '#3f4955',
        'text-muted': '#66717f',
      },
    },
  },
  dark: {
    roles: { accent: '#0a84ff', danger: '#ff4d4d', success: '#51cf66', warning: '#ffa94d', pro: '#bf5af2' },
    gray: {
      anchors: {
        'surface-0': '#10151b',
        'surface-1': '#151b23',
        'surface-2': '#19202a',
        'surface-3': '#1e2630',
        'text-primary': '#e4e9ef',
        'text-secondary': '#bcc6d1',
        'text-muted': '#97a3b1',
      },
    },
  },
})

// tint-wash (tint at 12% light, 18% dark) flattened onto `background`, since inputs take opaque hex.
const colors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, 'bg-user-message': '#d5e6f9', 'text-user-message': '#18202a' },
    dark: { ...made.theme.inputs.dark, 'bg-user-message': '#0f2944', 'text-user-message': '#e4e9ef' },
  },
} as const

// Shimo type scale: body 14 at 1.45, title 16/600. Radius-xl 12 for cards, radius-lg 10 for tiles.
const style: ThemeStyle = {
  Text: { fontFamily: ['sans'], fontSize: 14, lineHeight: 20 },
  Heading: { fontFamily: ['sans'], fontWeight: 'semibold' },
  UserMessage: { backgroundColor: 'bg-user-message', color: 'text-user-message', radius: 12, paddingX: 14, paddingY: 10 },
  // No box: the desktop draws thinking in the same row style, and a theme can't style it apart.
  ToolUse: { color: 'text-secondary' },
}

const LOOK: ThemeSetArgs = { colors }

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = made.problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let result
    try {
      result = await $.theme.set({ ...LOOK, style })
    } catch (error) {
      $.ui.log(String(error))
      result = await $.theme.set(LOOK)
    }

    if (!result.isDrawn) {
      $.ui.log(result.reason, { to: "debug" })
    }

    return next(e)
  })
}
