// One error state for every section, with a way out of it.
//
// The old copy told the learner to reopen the section, which meant closing the app's own screen and
// coming back to it - an instruction that assumes he knows what a section is and that reopening will
// help. This says what failed and offers the retry itself.

type Props = {
  message: string
  onRetry: () => void
  retrying?: boolean
}

export default function SectionError({ message, onRetry, retrying = false }: Props) {
  return (
    <div className="empty-state section-error" role="alert">
      <p>{message}</p>
      <button type="button" className="secondary-button section-error-retry" onClick={onRetry} disabled={retrying}>
        {retrying ? 'بيحاول تاني…' : 'حاول تاني'}
      </button>
    </div>
  )
}
