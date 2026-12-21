// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const mocks = vi.hoisted(() => ({
  allEntries: vi.fn(),
  setItem: vi.fn(),
  flushStorage: vi.fn(),
  buildBackup: vi.fn(),
  parseBackup: vi.fn(),
  planImport: vi.fn(),
  exportFile: vi.fn(),
}))

vi.mock('../../lib/appStorage', () => ({
  allEntries: mocks.allEntries,
  appStorage: { setItem: mocks.setItem },
  flushStorage: mocks.flushStorage,
}))
vi.mock('../../lib/progress-backup', () => ({
  buildBackup: mocks.buildBackup,
  parseBackup: mocks.parseBackup,
  planImport: mocks.planImport,
}))
vi.mock('../../lib/share-file', () => ({ exportFile: mocks.exportFile }))

import BackupPanel from '../BackupPanel'

const importPlan = {
  merged: { 'codeverse-learning-progress-v1': '["html-01"]' },
  keys: [{ key: 'codeverse-learning-progress-v1', added: 1, updated: 0, kept: 0, unreadable: false }],
  totalAdded: 1,
  totalUpdated: 0,
  totalKept: 0,
  ignored: [],
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.allEntries.mockResolvedValue({ entries: {} })
  mocks.setItem.mockImplementation(() => undefined)
  mocks.flushStorage.mockResolvedValue(undefined)
  mocks.buildBackup.mockReturnValue({ app: 'CODEVERSE', entries: {} })
  mocks.parseBackup.mockReturnValue(null)
  mocks.planImport.mockReturnValue(importPlan)
  mocks.exportFile.mockResolvedValue('saved')
  vi.spyOn(window, 'setTimeout').mockImplementation(() => 0 as unknown as ReturnType<typeof window.setTimeout>)
})

describe('BackupPanel', () => {
  it('shows the export and import actions with the local-first merge explanation', () => {
    render(<BackupPanel />)
    expect(screen.getByRole('heading', { name: 'نسخة من تقدمك' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'حفظ نسخة' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'استيراد نسخة' })).toBeInTheDocument()
    expect(screen.getByText(/الاستيراد بيدمج مع اللي عندك ومابيمسحش حاجة/)).toBeInTheDocument()
  })

  it('exports current local progress and reports the saved result', async () => {
    const user = userEvent.setup()
    mocks.allEntries.mockResolvedValue({ entries: { 'codeverse-learning-progress-v1': '[]' } })
    render(<BackupPanel />)
    await user.click(screen.getByRole('button', { name: 'حفظ نسخة' }))
    expect(mocks.buildBackup).toHaveBeenCalledWith({ 'codeverse-learning-progress-v1': '[]' })
    expect(mocks.exportFile).toHaveBeenCalledWith(
      JSON.stringify({ app: 'CODEVERSE', entries: {} }),
      expect.stringMatching(/^codeverse-progress-\d{4}-\d{2}-\d{2}\.json$/),
    )
    expect(await screen.findByRole('status')).toHaveTextContent('تم حفظ نسخة من تقدمك في ملف.')
  })

  it('explains when the selected file is not a valid CODEVERSE backup', async () => {
    const user = userEvent.setup()
    const { container } = render(<BackupPanel />)
    const input = container.querySelector('input[type="file"]')
    expect(input).not.toBeNull()
    await user.upload(input as HTMLInputElement, new File(['not a backup'], 'wrong.json', { type: 'application/json' }))
    expect(await screen.findByRole('status')).toHaveTextContent('الملف ده مش نسخة تقدم من CODEVERSE')
    expect(mocks.planImport).not.toHaveBeenCalled()
  })

  it('previews the merge before writing, then applies only after confirmation', async () => {
    const user = userEvent.setup()
    mocks.parseBackup.mockReturnValue({ entries: { 'codeverse-learning-progress-v1': '["html-01"]' } })
    render(<BackupPanel />)
    const input = document.querySelector('.backup-panel input[type="file"]')
    await user.upload(input as HTMLInputElement, new File(['{}'], 'progress.json', { type: 'application/json' }))

    const dialog = await screen.findByRole('dialog', { name: 'معاينة الدمج' })
    expect(dialog).toHaveTextContent('هيتضاف 1 عنصر جديد')
    expect(mocks.setItem).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'ادمج' }))
    await waitFor(() => expect(mocks.setItem).toHaveBeenCalledWith('codeverse-learning-progress-v1', '["html-01"]'))
    expect(mocks.flushStorage).toHaveBeenCalledOnce()
    expect(await screen.findByRole('status')).toHaveTextContent('تم دمج النسخة مع تقدمك')
  })

  it('does not write anything when the learner cancels the preview', async () => {
    const user = userEvent.setup()
    mocks.parseBackup.mockReturnValue({ entries: { 'codeverse-learning-progress-v1': '["html-01"]' } })
    const { container } = render(<BackupPanel />)
    await user.upload(
      container.querySelector('input[type="file"]') as HTMLInputElement,
      new File(['{}'], 'progress.json', { type: 'application/json' }),
    )
    await screen.findByRole('dialog', { name: 'معاينة الدمج' })
    await user.click(screen.getByRole('button', { name: 'إلغاء' }))
    expect(screen.queryByRole('dialog', { name: 'معاينة الدمج' })).not.toBeInTheDocument()
    expect(mocks.setItem).not.toHaveBeenCalled()
    expect(mocks.flushStorage).not.toHaveBeenCalled()
  })
})
