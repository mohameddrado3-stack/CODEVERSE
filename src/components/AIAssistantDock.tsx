import { ChevronLeft, ChevronRight } from 'lucide-react'
import AIAssistant from './AIAssistant'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  draftRequest?: { text: string; at: number }
  workspaceContext: string
}

export default function AIAssistantDock({ open, onOpenChange, workspaceContext, draftRequest }: Props) {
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
      <div className="assistant-dock-content">
        <AIAssistant
          storageKey="dock"
          initialMode="tutor"
          draftRequest={draftRequest}
          workspaceContext={workspaceContext}
          heading="مساعد CODEVERSE"
          description="مساعدك داخل القسم المفتوح."
          variant="drawer"
          onClose={() => onOpenChange(false)}
        />
      </div>
    </aside>
  </>
}
