export const JS_SANDBOX_NETWORK_GUARD = `
// User snippets execute in a dedicated Worker without access to the app DOM.
// Keep the environment useful for local exercises, but do not allow network IO,
// nested execution contexts, remote scripts, or cross-context communication.
const networkDisabled = () => Promise.reject(new Error('Network access is disabled in the local exercise runner.'))
const blockedApi = name => class { constructor() { throw new Error(name + ' is disabled in the local exercise runner.') } }
const blockGlobal = (name, value) => {
  try { Object.defineProperty(self, name, { value, configurable: false, writable: false }) }
  catch { try { self[name] = value } catch {} }
}
blockGlobal('fetch', networkDisabled)
const fetch = networkDisabled
for (const name of ['XMLHttpRequest', 'WebSocket', 'EventSource', 'Worker', 'SharedWorker', 'RTCPeerConnection', 'BroadcastChannel']) {
  blockGlobal(name, blockedApi(name))
}
const XMLHttpRequest = blockedApi('XMLHttpRequest')
const WebSocket = blockedApi('WebSocket')
const EventSource = blockedApi('EventSource')
const Worker = blockedApi('Worker')
const SharedWorker = blockedApi('SharedWorker')
const RTCPeerConnection = blockedApi('RTCPeerConnection')
const BroadcastChannel = blockedApi('BroadcastChannel')
const importScripts = () => { throw new Error('External scripts are disabled in the local exercise runner.') }
blockGlobal('importScripts', importScripts)
` 
