// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'

const mocks = vi.hoisted(() => ({
  load: vi.fn(),
  changedEvent: 'codeverse-completion-changed',
}))

vi.mock('../../data/completion-store', () => ({
  COMPLETION_CHANGED_EVENT: mocks.changedEvent,
  loadCompletionReport: mocks.load,
}))

import { useCompletionReport } from '../use-completion-report'

const report = (percent: number) => ({
  overall: { lessonCount: 10, completed: percent / 10, started: 3, percent },
  groups: [],
  subjects: [],
  lessons: [],
  rule: 'الدرس يتحسب بعد إكمال ما بداخله.',
})

beforeEach(() => {
  mocks.load.mockReset()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('useCompletionReport', () => {
  it('loads the first report and reloads when a completion change is announced', async () => {
    const first = report(30)
    const next = report(40)
    mocks.load.mockResolvedValueOnce(first).mockResolvedValueOnce(next)

    const { result } = renderHook(() => useCompletionReport())
    await waitFor(() => expect(result.current).toEqual({ report: first, failed: false }))
    expect(mocks.load).toHaveBeenCalledTimes(1)

    act(() => window.dispatchEvent(new Event(mocks.changedEvent)))
    await waitFor(() => expect(result.current).toEqual({ report: next, failed: false }))
    expect(mocks.load).toHaveBeenCalledTimes(2)
  })

  it('marks the hook failed when the report cannot be loaded', async () => {
    mocks.load.mockRejectedValueOnce(new Error('storage unavailable'))
    const { result } = renderHook(() => useCompletionReport())
    await waitFor(() => expect(result.current).toEqual({ report: null, failed: true }))
  })

  it('removes its event listener when the consuming component unmounts', async () => {
    mocks.load.mockResolvedValue(report(10))
    const add = vi.spyOn(window, 'addEventListener')
    const remove = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useCompletionReport())
    await waitFor(() => expect(mocks.load).toHaveBeenCalledOnce())
    unmount()
    expect(add).toHaveBeenCalledWith(mocks.changedEvent, expect.any(Function))
    expect(remove).toHaveBeenCalledWith(mocks.changedEvent, expect.any(Function))
  })
})
