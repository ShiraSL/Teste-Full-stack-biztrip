import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pagination } from './Pagination'

const meta = {
  title: 'Componentes/Pagination',
  component: Pagination,
  args: { currentPage: 1, lastPage: 1, onPageChange: () => undefined },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const SinglePage: Story = {}

export const FirstPage: Story = { args: { lastPage: 5 } }

export const MiddlePage: Story = { args: { currentPage: 3, lastPage: 5 } }

export const LastPage: Story = { args: { currentPage: 5, lastPage: 5 } }
