const MAX_ERROR_LENGTH = 3000

export const formatPythonRuntimeError = (error: unknown): string => {
  const message = error instanceof Error ? error.message : String(error ?? '')
  const missing = message.match(/No module named ['\"]([^'\"]+)['\"]/i)
    ?? message.match(/The module ['\"]([^'\"]+)['\"] is not installed/i)
    ?? message.match(/Package ['\"]([^'\"]+)['\"] not found/i)
  if (missing?.[1]) {
    return `المكتبة «${missing[1]}» مش موجودة ضمن حزم Python المضمنة في CODEVERSE حاليًا. تشغيل Python الأساسي يعمل أوفلاين، لكن المكتبات الإضافية لازم تتضمّن في نسخة التطبيق أولًا؛ التطبيق لا ينزّل حزمًا من الإنترنت أثناء تشغيل الكود.`
  }
  return message.slice(0, MAX_ERROR_LENGTH) || 'حدث خطأ غير معروف أثناء تشغيل Python.'
}
