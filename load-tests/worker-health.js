import http from 'k6'
import { check, sleep } from 'k6'

const baseUrl = __ENV.BASE_URL || 'http://127.0.0.1:8787'
const parsed = new URL(baseUrl)
const loopback = ['127.0.0.1', 'localhost', '::1'].includes(parsed.hostname)
if (!loopback && __ENV.ALLOW_REMOTE_LOAD_TEST !== '1') {
  throw new Error('Refusing to load-test a remote Worker without explicit staging authorization.')
}

export const options = {
  vus: 12,
  duration: '15s',
  thresholds: {
    checks: ['rate>0.99'],
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
}

export default function () {
  const response = http.get(baseUrl.replace(/\/$/, '') + '/health', {
    headers: { Origin: 'http://localhost:5173' },
    tags: { route: 'worker-health' },
  })
  check(response, {
    'health returns 200': result => result.status === 200,
    'health payload is ok': result => {
      try { return JSON.parse(result.body).ok === true } catch { return false }
    },
  })
  sleep(0.1)
}
