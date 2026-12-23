import '@fontsource-variable/inter'
import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { Preview } from '@storybook/react-vite'
import { applyGlobalStyles } from '../src/styles/globalStyles'

applyGlobalStyles()

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <RadixTooltip.Provider>
        <Story />
      </RadixTooltip.Provider>
    ),
  ],
}

export default preview
