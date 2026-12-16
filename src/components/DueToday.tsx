import { dueTodayCount } from '../data/review-cards'

// "Due today" for spaced repetition, shown on the home page and the study board.
export default function DueToday({ onOpen }: { onOpen?: () => void }) {
  const due = dueTodayCount()
  return (
    <section className="due-today" aria-label="مراجعات النهارده">
      <strong>{due > 0 ? 'عندك ' + due + (due === 1 ? ' بطاقة' : ' بطاقات') + ' للمراجعة النهارده' : 'خلّصت مراجعات النهارده'}</strong>
      <small>{due > 0 ? 'دقايق قليلة دلوقتي بتثبّت اللي اتعلمته.' : 'هترجع بطاقات جديدة لما يحين موعدها.'}</small>
      {due > 0 && onOpen && <button type="button" className="due-today-open" onClick={onOpen}>ابدأ المراجعة</button>}
    </section>
  )
}
