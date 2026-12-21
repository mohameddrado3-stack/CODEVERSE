// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import AppErrorBoundary from '../AppErrorBoundary'

afterEach(() => { cleanup(); vi.restoreAllMocks() })

function BrokenScreen(): never {
  throw new Error('render failure for boundary test')
}

describe('AppErrorBoundary', () => {
  it('replaces a failed application subtree with a recoverable Arabic alert', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(
      <AppErrorBoundary>
        <BrokenScreen />
      </AppErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('حصلت مشكلة غير متوقعة')
    expect(screen.getByText(/تقدمك المحفوظ على الجهاز لم يتم حذفه/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'إعادة تحميل التطبيق' })).toBeInTheDocument()
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })

  it('renders normal application content without changing it', () => {
    render(
      <AppErrorBoundary>
        <p>المحتوى سليم</p>
      </AppErrorBoundary>,
    )
    expect(screen.getByText('المحتوى سليم')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
