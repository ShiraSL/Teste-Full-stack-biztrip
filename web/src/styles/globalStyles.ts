import { globalCss } from './theme'

export const applyGlobalStyles = globalCss({
  '*, *::before, *::after': { boxSizing: 'border-box' },
  'body, h1, h2, p, ul, dl, dd': { margin: 0, padding: 0 },
  body: {
    fontFamily: '$body',
    fontSize: '$md',
    color: '$text',
    backgroundColor: '$background',
    WebkitFontSmoothing: 'antialiased',
  },
  'button, input': { font: 'inherit', color: 'inherit' },
  ul: { listStyle: 'none' },
})
