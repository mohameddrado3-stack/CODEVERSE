import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { failed: boolean }

export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error('[CODEVERSE] Unhandled interface error', error)
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <main className="app-error-boundary" role="alert" dir="rtl">
        <section className="app-error-boundary__card">
          <span className="app-error-boundary__mark" aria-hidden="true">!</span>
          <h1>حصلت مشكلة غير متوقعة</h1>
          <p>واجهة CODEVERSE وقفت بسبب خطأ. تقدمك المحفوظ على الجهاز لم يتم حذفه.</p>
          <button type="button" onClick={() => window.location.reload()}>
            إعادة تحميل التطبيق
          </button>
        </section>
      </main>
    )
  }
}
