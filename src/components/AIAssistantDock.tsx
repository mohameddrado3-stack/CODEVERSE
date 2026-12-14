import { Bot, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'
import AIAssistant from './AIAssistant'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceContext: string
}

export default function AIAssistantDock({ open, onOpenChange, workspaceContext }: Props) {
  return <>
    <button
      type="button"
      className={'assistant-dock-toggle' + (open ? ' is-open' : '')}
      onClick={() => onOpenChange(!open)}
      aria-label={open ? 'إغلاق مساعد CODEVERSE' : 'فتح مساعد CODEVERSE'}
      aria-expanded={open}
      aria-controls="codeverse-assistant-drawer"
    >
      {open ? <ChevronRight size={21} /> : <ChevronLeft size={21} />}
      <span>AI</span>
    </button>
    <aside
      id="codeverse-assistant-drawer"
      className={'assistant-dock-panel' + (open ? ' is-open' : '')}
      aria-label="مساعد CODEVERSE الجانبي"
      aria-hidden={!open}
    >
      <header className="assistant-dock-topbar">
        <div className="ai-chat-avatar"><Bot size={20} /></div>
        <span>CODEVERSE AI <small><Sparkles size={10} /> مساعد القسم الحالي</small></span>
        <button type="button" onClick={() => onOpenChange(false)} aria-label="إغلاق المساعد"><X size={17} /></button>
      </header>
      <div className="assistant-dock-content">
        <AIAssistant
          initialMode="tutor"
          workspaceContext={workspaceContext}
          heading="مساعد CODEVERSE"
          description="مساعدك داخل القسم المفتوح."
          variant="drawer"
        />
      </div>
    </aside>
  </>
}
