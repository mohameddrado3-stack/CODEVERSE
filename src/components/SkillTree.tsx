import '../styles/cyber-tools.css'
import { CheckCircle2, Flag, LockKeyhole } from 'lucide-react'

type SkillTreeProps = {
  course: { name: string; lessons: Array<{ id: string }> }
  completedLessonIds: string[]
}

const stages = [
  { title: 'الأساسيات', description: 'فهم المفاهيم والمصطلحات الأولى', end: 0.25 },
  { title: 'التطبيق', description: 'استخدام المفاهيم في تمارين عملية', end: 0.5 },
  { title: 'التعمّق', description: 'ربط الموضوعات وحل مشكلات مركبة', end: 0.75 },
  { title: 'المشروع', description: 'تجميع المهارات في تطبيق متكامل', end: 1 },
]

export default function SkillTree({ course, completedLessonIds }: SkillTreeProps) {
  const total = course.lessons.length
  const completed = course.lessons.filter(lesson => completedLessonIds.includes(lesson.id)).length
  const progress = total ? completed / total : 0
  const currentStage = stages.findIndex(stage => progress < stage.end)
  const activeStage = currentStage === -1 ? stages.length - 1 : currentStage
  const Icon = ({ index }: { index: number }) => {
    if (progress >= stages[index].end) return <CheckCircle2 size={18} />
    if (index === activeStage) return <Flag size={18} />
    return <LockKeyhole size={17} />
  }

  return (
    <section className="skill-tree" aria-label={'خريطة تقدم مسار ' + course.name}>
      <div className="skill-tree-heading">
        <div><span className="section-kicker">LEARNING ROADMAP</span><h3>خريطة المهارات</h3><p>مراحل مرئية لتتبع تقدمك داخل المسار.</p></div>
        <div className="skill-tree-count"><strong>{completed}/{total}</strong><span>درس مكتمل</span></div>
      </div>
      <div className="skill-tree-track" role="list">
        {stages.map((stage, index) => {
          const done = progress >= stage.end
          const active = index === activeStage && !done
          return (
            <article className={'skill-tree-stage' + (done ? ' done' : active ? ' active' : ' upcoming')} key={stage.title} role="listitem">
              <span className="skill-tree-icon"><Icon index={index} /></span>
              <div><strong>{stage.title}</strong><p>{stage.description}</p><small>{Math.min(total, Math.ceil(total * stage.end))} درس كهدف تراكمي</small></div>
            </article>
          )
        })}
      </div>
      <div className="skill-tree-progress"><span style={{ width: (progress * 100) + '%' }} /></div>
    </section>
  )
}
