import { describe, expect, it } from 'vitest'
import { formatPythonRuntimeError } from '../python-runtime'

describe('offline Python runtime errors', () => {
  it('explains missing modules without claiming they can be downloaded during code execution', () => {
    const message = formatPythonRuntimeError(new Error("ModuleNotFoundError: No module named 'pandas'"))
    expect(message).toContain('pandas')
    expect(message).toContain('أوفلاين')
    expect(message).toContain('لا ينزّل')
  })

  it('recognizes Pyodide package-not-installed messages', () => {
    expect(formatPythonRuntimeError("The module 'numpy' is not installed")).toContain('numpy')
  })

  it('keeps ordinary syntax/runtime errors readable and bounded', () => {
    expect(formatPythonRuntimeError(new Error('SyntaxError: invalid syntax'))).toContain('SyntaxError')
    expect(formatPythonRuntimeError(new Error('x'.repeat(4000)))).toHaveLength(3000)
    expect(formatPythonRuntimeError(null)).toContain('خطأ غير معروف')
  })
})
