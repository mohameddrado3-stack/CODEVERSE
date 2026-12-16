// What a learner reads when the AI service does not answer.
//
// The rule: a status code is a fact about our infrastructure, not about his phone, and
// nothing he can act on. So no status codes, no "Worker", no binding names, no "rate
// limiter" in any sentence a student reads. The assistant has said this plainly since
// the outage started - "المشكلة عندنا مش في النت عندك" - and every other screen that
// talks to the same service should say the same thing in the same words.
//
// When the service does send its own Arabic sentence, that sentence is better than ours:
// it is written where the failure actually happens. It is used only if it reads like
// something written for a person - Arabic text with no infrastructure words in it.

const INFRASTRUCTURE_WORDS = /worker|binding|http|status|token|origin|rate.?limit|kv|d1|api|json|503|429|500|502/i

const readsLikeItIsForAPerson = (text?: string): boolean => {
  const trimmed = (text ?? '').trim()
  if (!trimmed || trimmed.length > 300) return false
  if (!/[\u0600-\u06FF]/.test(trimmed)) return false
  return !INFRASTRUCTURE_WORDS.test(trimmed)
}

export const SERVICE_DOWN = 'خدمة المساعد مش بترد دلوقتي. المشكلة عندنا مش في النت عندك. جرّب تاني بعد شويّة.'
export const EXAMS_SERVICE_DOWN = 'خدمة الامتحانات مش بترد دلوقتي. المشكلة عندنا مش في النت عندك. جرّب تاني بعد شويّة.'
export const SERVICE_BUSY = 'الخدمة مشغولة دلوقتي. استنى دقيقة وجرّب تاني.'
export const REQUEST_TOO_LARGE = 'الطلب أكبر من الحد المسموح. اختصر المحتوى وجرّب تاني.'
export const SERVICE_NOT_IN_THIS_BUILD = 'الخدمة مش متاحة في النسخة اللي معاك. حدّث التطبيق وجرّب تاني.'

export const serviceFailure = (status: number, serverText?: string, down = SERVICE_DOWN): string => {
  if (status === 429) return SERVICE_BUSY
  if (status === 413) return REQUEST_TOO_LARGE
  if (status === 404) return SERVICE_NOT_IN_THIS_BUILD
  // 5xx is the service itself: the same honesty the assistant uses, in the same shape.
  if (status >= 500) return readsLikeItIsForAPerson(serverText) ? (serverText as string).trim() : down
  return readsLikeItIsForAPerson(serverText) ? (serverText as string).trim() : down
}
