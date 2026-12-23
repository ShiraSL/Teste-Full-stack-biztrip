import { styled } from '../styles/theme'
import { Button } from './Button'

const Nav = styled('nav', {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '$2',
  width: '100%',
})

const Pages = styled('div', { display: 'flex', gap: '$2' })

const PageButton = styled(Button, {
  minWidth: 48,
  variants: {
    current: {
      true: {
        color: '$primary',
        backgroundColor: '$primarySoft',
        '&:hover:not(:disabled)': { backgroundColor: '$primarySoft' },
      },
      false: {
        color: '$textStrong',
        backgroundColor: 'transparent',
        '&:hover:not(:disabled)': { backgroundColor: '$background' },
      },
    },
  },
})

interface PaginationProps {
  currentPage: number
  lastPage: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, lastPage, onPageChange }: PaginationProps) {
  const pages = [currentPage - 1, currentPage, currentPage + 1].filter((page) => page >= 1 && page <= lastPage)

  return (
    <Nav aria-label="Paginação">
      <Button variant="secondary" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>
        Anterior
      </Button>
      <Pages>
        {pages.map((page) => (
          <PageButton
            key={page}
            current={page === currentPage}
            aria-label={`Página ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
            onClick={() => page !== currentPage && onPageChange(page)}
          >
            {page}
          </PageButton>
        ))}
      </Pages>
      <Button variant="secondary" disabled={currentPage >= lastPage} onClick={() => onPageChange(currentPage + 1)}>
        Próximo
      </Button>
    </Nav>
  )
}
