export const PYODIDE_ASSET_PATH = '/assets/pyodide/'

export function getPyodideIndexUrl(origin: string): string {
  return new URL(PYODIDE_ASSET_PATH, origin).href
}
