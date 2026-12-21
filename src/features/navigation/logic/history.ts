/**
 * Identifies a navigation entry created by CODEVERSE's own layer stack.
 *
 * Android WebView can report canGoBack=false while history.state still contains
 * the marker pushed by the React app. Keep this decision pure and independent
 * from Capacitor so navigation behavior can be tested without a device.
 */
export function hasCodeverseHistoryLayer(state: unknown): boolean {
  if (!state || typeof state !== 'object' || !('codeverseDepth' in state)) return false

  const depth = (state as { codeverseDepth?: unknown }).codeverseDepth
  return typeof depth === 'number' && Number.isInteger(depth) && depth > 0
}
