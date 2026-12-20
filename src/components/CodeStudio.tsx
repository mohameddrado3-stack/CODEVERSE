import '../styles/code-studio.css'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror'
import { redo, undo } from '@codemirror/commands'
import { oneDark } from '@codemirror/theme-one-dark'
import { LanguageDescription } from '@codemirror/language'
import { languages } from '@codemirror/language-data'
import type { Extension } from '@codemirror/state'
import { ArrowRight, Bot, Check, Code2, Download, FilePlus2, FolderPlus, History, Maximize2, Minus, Play, Plus, Redo2, Square, Trash2, Undo2, Upload, X } from 'lucide-react'
import { appStorage } from '../lib/appStorage'
import { exportFile } from '../lib/share-file'
import { exportProjectZip, explainExportFailure, type StudioExportFile } from '../lib/studio-export'
import { evaluateLessonTask, lessonRunnable, type StudioCheck } from '../lib/studio-task'
import { checkCssRuleTask } from '../lib/studio-css-task'
import { findTemplate, studioTemplates } from '../lib/studio-templates'
import { buildAssertionScript, deriveDomExpectation } from '../lib/studio-dom-check'
import { runJavaScript } from '../lib/js-runner'
import { JS_SANDBOX_NETWORK_GUARD } from '../lib/js-network-guard'
import { lessonKey, noteStudioTaskPassed } from '../data/completion-store'

type StudioFile = { id: string; name: string; language: string; content: string; folder?: string }
type StudioProject = { id: string; name: string; language: string; files: StudioFile[]; folders?: string[]; activeFileId: string; updatedAt: number; lessonId?: string; lessonCode?: string }
type StudioRevision = { id: string; fileId: string; content: string; createdAt: number }
const STORAGE_KEY = 'codeverse-studio-projects-v1'
const LAST_PROJECT_KEY = 'codeverse-studio-active-project-v1'
const REVISION_STORAGE_KEY = 'codeverse-studio-revisions-v1'
const supportedLanguages = ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Python', 'Java', 'Kotlin', 'C++', 'C#', 'SQL', 'PHP', 'Go', 'Rust', 'Bash']
const makeId = () => String(Date.now()) + '-' + Math.random().toString(36).slice(2, 8)

const starterFiles = (language: string): StudioFile[] => {
  const make = (name: string, fileLanguage: string, content: string): StudioFile => ({ id: makeId(), name, language: fileLanguage, content })
  if (language === 'HTML') return [
    make('index.html', 'HTML', '<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>مشروعي الأول</title>\n</head>\n<body>\n  <main class="card">\n    <h1>مرحباً من CODEVERSE</h1>\n    <p>ابدأ بتعديل هذا المشروع.</p>\n    <button id="action">جرّبني</button>\n  </main>\n</body>\n</html>'),
    make('style.css', 'CSS', 'body {\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  background: #0b1725;\n  color: #eef8f6;\n}\n.card {\n  padding: 2rem;\n  border: 1px solid #3a7775;\n  border-radius: 1rem;\n  background: #14283a;\n}'),
    make('script.js', 'JavaScript', "document.querySelector('#action')?.addEventListener('click', () => {\n  console.log('أحسنت! JavaScript يعمل.');\n  document.querySelector('p').textContent = 'تم تنفيذ JavaScript بنجاح.';\n});"),
  ]
  const templates: Record<string, { name: string; code: string }> = {
    CSS: { name: 'style.css', code: '/* اكتب قواعد CSS هنا */\n.example {\n  display: grid;\n  gap: 1rem;\n}' },
    JavaScript: { name: 'main.js', code: "const message = 'Hello, CODEVERSE!';\nconsole.log(message);" },
    TypeScript: { name: 'main.ts', code: "type Learner = { name: string; completed: number };\nconst learner: Learner = { name: 'Mohamed', completed: 0 };\nconsole.log(learner);" },
    Python: { name: 'main.py', code: "def greet(name: str) -> str:\n    return f'Hello, {name}!'\n\nprint(greet('CODEVERSE'))" },
    Java: { name: 'Main.java', code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, CODEVERSE!");\n    }\n}' },
    Kotlin: { name: 'Main.kt', code: 'fun main() {\n    val message = "Hello, CODEVERSE!"\n    println(message)\n}' },
    'C++': { name: 'main.cpp', code: '#include <iostream>\n#include <string>\nint main() {\n    std::string message = "Hello, CODEVERSE!";\n    std::cout << message << std::endl;\n    return 0;\n}' },
    'C#': { name: 'Program.cs', code: 'using System;\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, CODEVERSE!");\n    }\n}' },
    SQL: { name: 'query.sql', code: 'CREATE TABLE learners (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  completed_lessons INTEGER DEFAULT 0\n);\nSELECT * FROM learners;' },
    PHP: { name: 'index.php', code: '<?php\n$message = "Hello, CODEVERSE!";\necho htmlspecialchars($message, ENT_QUOTES, "UTF-8");\n' },
    Go: { name: 'main.go', code: 'package main\nimport "fmt"\nfunc main() {\n    fmt.Println("Hello, CODEVERSE!")\n}' },
    Rust: { name: 'main.rs', code: 'fn main() {\n    let message = "Hello, CODEVERSE!";\n    println!("{message}");\n}' },
    Bash: { name: 'main.sh', code: '#!/usr/bin/env bash\nset -euo pipefail\nmessage="Hello, CODEVERSE!"\nprintf "%s\\n" "$message"\n' },
    HTML: { name: 'index.html', code: '<!doctype html>\n<html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>CODEVERSE</title></head><body><h1>مرحباً</h1></body></html>' },
  }
  const template = templates[language] ?? templates.JavaScript
  return [make(template.name, language, template.code)]
}

const readProjects = (): StudioProject[] => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((item): item is StudioProject => !!item && typeof item === 'object' &&
      typeof item.id === 'string' && typeof item.name === 'string' && typeof item.language === 'string' &&
      Array.isArray(item.files) && typeof item.activeFileId === 'string' && typeof item.updatedAt === 'number').slice(0, 100)
  } catch { return [] }
}
const readLastProjectId = () => {
  try { return appStorage.getItem(LAST_PROJECT_KEY) ?? '' } catch { return '' }
}
const readRevisions = (): StudioRevision[] => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(REVISION_STORAGE_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((item): item is StudioRevision => !!item && typeof item === 'object' &&
      typeof item.id === 'string' && typeof item.fileId === 'string' &&
      typeof item.content === 'string' && item.content.length <= 200000 &&
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)).slice(0, 20)
  } catch { return [] }
}
// The web preview is composed from the project's own HTML, CSS and JavaScript,
// with a policy that blocks network access and every escape from the frame.
const composeWebDocument = (project: StudioProject): string => {
  const htmlFile = project.files.find(file => file.language === 'HTML' || file.name.endsWith('.html'))
  if (!htmlFile) return ''
  const css = project.files.filter(file => file.language === 'CSS' || file.name.endsWith('.css')).map(file => file.content).join('\n')
  const js = project.files.filter(file => file.language === 'JavaScript' || file.name.endsWith('.js')).map(file => file.content).join('\n')
  const policyMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none';">`
  const html = htmlFile.content
  const withCss = html.includes('</head>') ? html.replace('</head>', '<style>' + safeStyle(css) + '</style></head>') : '<style>' + safeStyle(css) + '</style>' + html
  const withJs = withCss.includes('</body>') ? withCss.replace('</body>', '<script>' + safeScript(js) + '</script></body>') : withCss + '<script>' + safeScript(js) + '</script>'
  return /<head\b[^>]*>/i.test(withJs)
    ? withJs.replace(/<head\b[^>]*>/i, head => head + policyMeta)
    : /<html\b[^>]*>/i.test(withJs)
      ? withJs.replace(/<html\b[^>]*>/i, htmlTag => htmlTag + '<head>' + policyMeta + '</head>')
      : policyMeta + withJs
}

const safeStyle = (value: string) => value.replace(/<\/style/gi, '<\\/style')
const safeScript = (value: string) => value.replace(/<\/script/gi, '<\\/script')

type CodeStudioProps = { onBackToLesson?: () => void; onAskAssistant?: (text: string) => void }
type EditorDiagnostic = { severity: 'error' | 'warning' | 'info'; message: string; detail?: string }
const inspectSource = (file: StudioFile | null): EditorDiagnostic[] => {
  if (!file) return []
  const source = file.content
  if (file.language === 'JavaScript') {
    // Compiling the source catches real syntax errors without running anything.
    // Module syntax cannot be compiled this way, so say so instead of pretending.
    if (/^\s*(import|export)\s/m.test(source)) {
      return [{ severity: 'info', message: 'الملف يستخدم صيغة الوحدات (import/export)، والفحص السريع لا يغطيها. شغّل الكود للتأكد.' }]
    }
    try {
      new Function(source)
      return []
    } catch (error) {
      const message = error instanceof Error ? error.message : 'خطأ نحوي غير معروف.'
      return [{ severity: 'error', message: 'خطأ نحوي في JavaScript:', detail: message }]
    }
  }
  if (file.language === 'CSS') {
    const opens = (source.match(/{/g) ?? []).length, closes = (source.match(/}/g) ?? []).length
    return opens === closes ? [] : [{ severity: 'error', message: opens > closes ? 'يوجد قوس { بلا إغلاق }.' : 'يوجد قوس } زائد.' }]
  }
  if (file.language === 'HTML') {
    const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'])
    const stack: string[] = []
    for (const match of source.matchAll(/<\/?([a-zA-Z][\w:-]*)\b[^>]*>/g)) {
      const token = match[0], tag = (match[1] ?? '').toLowerCase()
      if (token.startsWith('</')) { const last = stack.pop(); if (last !== tag) return [{ severity: 'warning', message: `وسم الإغلاق </${tag}> لا يطابق ${last ? `<${last}>` : 'أي وسم مفتوح'}.` }] }
      else if (!token.endsWith('/>') && !voidTags.has(tag)) stack.push(tag)
    }
    return stack.length ? [{ severity: 'warning', message: `وسم <${stack[stack.length - 1]}> لم يتم إغلاقه.` }] : []
  }
  return [{ severity: 'info', message: 'الفحص المتقدم غير مفعّل لهذه اللغة؛ الكتابة والتلوين متاحان.' }]
}

export default function CodeStudio({ onBackToLesson, onAskAssistant }: CodeStudioProps) {
  const [projects, setProjects] = useState<StudioProject[]>(readProjects)
  const [revisions, setRevisions] = useState<StudioRevision[]>(readRevisions)
  const [showHistory, setShowHistory] = useState(false)
  const [activeProjectId, setActiveProjectId] = useState(readLastProjectId)
  const [language, setLanguage] = useState('JavaScript')
  const [newProjectName, setNewProjectName] = useState('')
  const [templateId, setTemplateId] = useState('page')
  const [showNewProject, setShowNewProject] = useState(false)
  const [editorExtension, setEditorExtension] = useState<Extension | null>(null)
  const [output, setOutput] = useState('المخرجات ستظهر هنا بعد تشغيل JavaScript أو معاينة HTML.')
  const [previewDocument, setPreviewDocument] = useState('')
  const [previewAssertion, setPreviewAssertion] = useState('')
  const [activeTab, setActiveTab] = useState<'console' | 'preview'>('console')
  const [notice, setNotice] = useState('')
  // Deleting a project or a file throws away real work, so it asks first and the
  // question names what goes. A mis-tap on a phone used to be unrecoverable.
  const [pendingDelete, setPendingDelete] = useState<{ kind: 'project' | 'file'; id: string } | null>(null)
  const [previewTime, setPreviewTime] = useState<number | null>(null)
  const [pythonBusy, setPythonBusy] = useState(false)
  const previewStartedAt = useRef<number | null>(null)
  const [showFileForm, setShowFileForm] = useState(false)
  const [newFileName, setNewFileName] = useState('')
  const [activeFolder, setActiveFolder] = useState('*')
  const [fileSearch, setFileSearch] = useState('')
  const [showFolderForm, setShowFolderForm] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const frameRef = useRef<HTMLIFrameElement>(null)
  const pythonWorkerRef = useRef<Worker | null>(null)
  const editorRef = useRef<ReactCodeMirrorRef | null>(null)
  const jsWorkerRef = useRef<Worker | null>(null)
  const [editorFontSize, setEditorFontSize] = useState(14)
  const [fullScreen, setFullScreen] = useState(false)
  const [taskChecks, setTaskChecks] = useState<StudioCheck[] | null>(null)
  const [taskExpected, setTaskExpected] = useState<string | null>(null)
  const [taskActual, setTaskActual] = useState<string | null>(null)
  const [taskRunning, setTaskRunning] = useState(false)
  const [pageCheckRunning, setPageCheckRunning] = useState(false)
  // One check, one answer: the page check awaits the frame's reply instead of relying on a state
  // update from a message listener, and gives up with a sentence when nothing comes back.
  const assertWaiter = useRef<((result: { ok?: boolean; kind?: string; detail?: string }) => void) | null>(null)
  const assertRequestId = useRef(0)
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setActiveFolder('*')
    setFileSearch('')
  }, [activeProjectId])

  const activeProject = projects.find(project => project.id === activeProjectId) ?? null
  // Which kind of task this lesson can actually have: a page to render, a stylesheet rule, a script
  // that prints, or none at all.
  const lessonKind: 'page' | 'css' | 'script' | 'none' = (() => {
    const code = activeProject?.lessonCode ?? ''
    if (!code) return 'none'
    if (code.includes('<')) return 'page'
    if (/^\s*[.#a-z*:\[][^\n{]*\{[^}]*\}/im.test(code) && !/\b(function|const|let|console\.|=>)\b/.test(code)) return 'css'
    if (lessonRunnable(code)) return 'script'
    return 'none'
  })()
  const visibleFiles = useMemo(() => activeProject?.files.filter(file => (activeFolder === '*' || (file.folder ?? '') === activeFolder) && (!fileSearch.trim() || (file.name + ' ' + file.content).toLowerCase().includes(fileSearch.trim().toLowerCase()))) ?? [], [activeProject?.files, activeFolder, fileSearch])
  const activeFile = visibleFiles.find(file => file.id === activeProject?.activeFileId) ?? visibleFiles[0] ?? null
  const diagnostics = useMemo(() => inspectSource(activeFile), [activeFile?.id, activeFile?.content, activeFile?.language])

  useEffect(() => {
    try {
      appStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
      if (activeProjectId) appStorage.setItem(LAST_PROJECT_KEY, activeProjectId)
    } catch { setNotice('مساحة التخزين ممتلئة. صدّر مشاريعك ثم احذف الملفات غير المستخدمة.') }
  }, [projects, activeProjectId])

  useEffect(() => {
    try { appStorage.setItem(REVISION_STORAGE_KEY, JSON.stringify(revisions.slice(0, 20))) }
    catch { setNotice('سجل النسخ ممتلئ. صدّر مشروعك أو احذف نسخًا قديمة.') }
  }, [revisions])

  useEffect(() => {
    if (!activeFile || !activeFile.content.trim()) return
    const fileId = activeFile.id
    const content = activeFile.content
    const timer = window.setTimeout(() => {
      setRevisions(current => {
        if (current.some(item => item.fileId === fileId && item.content === content)) return current
        return [{ id: makeId(), fileId, content, createdAt: Date.now() }, ...current].slice(0, 20)
      })
    }, 20000)
    return () => window.clearTimeout(timer)
  }, [activeFile?.id, activeFile?.content])

  useEffect(() => {
    let current = true
    setEditorExtension(null)
    if (!activeFile) return
    const description = LanguageDescription.matchLanguageName(languages, activeFile.language, true)
    if (description) description.load().then(support => { if (current) setEditorExtension(support) }).catch(() => setEditorExtension(null))
    return () => { current = false }
  }, [activeFile?.id, activeFile?.language])

  useEffect(() => {
    const pending = sessionStorage.getItem('codeverse-studio-pending')
    if (!pending) return
    try {
      const data = JSON.parse(pending) as { language?: string; fileName?: string; code?: string; title?: string; lessonId?: string }
      if (typeof data.language !== 'string' || typeof data.fileName !== 'string' || typeof data.code !== 'string' || data.code.length > 200000) {
        throw new Error('بيانات الدرس غير صالحة.')
      }
      const lessonId = typeof data.lessonId === 'string' && data.lessonId ? data.lessonId : ''
      const existing = lessonId ? projects.find(project => project.lessonId === lessonId) : undefined
      if (existing) {
        const file: StudioFile = { id: makeId(), name: data.fileName.slice(0, 100), language: data.language, content: data.code }
        setProjects(current => current.map(project => project.id === existing.id
          ? { ...project, files: project.files.length === 0 ? [file] : project.files, activeFileId: project.files.length === 0 ? file.id : project.activeFileId, lessonCode: project.lessonCode ?? data.code, updatedAt: Date.now() }
          : project))
        setActiveProjectId(existing.id)
        setActiveFolder('*')
        setFileSearch('')
        setOutput('تم فتح مشروع هذا الدرس المحفوظ. تعديلاتك السابقة كما هي.')
        setNotice('تم فتح مشروع الدرس المحفوظ في المحرر.')
        sessionStorage.removeItem('codeverse-studio-pending')
        return
      }
      if (projects.length >= 100) {
        setNotice('وصلت إلى الحد الأقصى وهو 100 مشروع. احذف مشروعًا غير مستخدم ثم أعد فتح الدرس.')
        sessionStorage.removeItem('codeverse-studio-pending')
        return
      }
      const file: StudioFile = { id: makeId(), name: data.fileName.slice(0, 100), language: data.language, content: data.code }
      const project: StudioProject = {
        id: makeId(),
        name: (data.title || data.language + ' lesson project').slice(0, 80),
        language: data.language,
        files: [file],
        folders: [],
        activeFileId: file.id,
        updatedAt: Date.now(),
        ...(lessonId ? { lessonId, lessonCode: data.code } : {}),
      }
      setProjects(current => [project, ...current].slice(0, 100))
      setActiveProjectId(project.id)
      setActiveFolder('*')
      setFileSearch('')
      setOutput('تم فتح مثال الدرس في مشروع مستقل. تعديلاتك ستُحفظ تلقائيًا.')
      setNotice('تم نقل مثال الدرس إلى المحرر الرئيسي.')
      sessionStorage.removeItem('codeverse-studio-pending')
    } catch {
      sessionStorage.removeItem('codeverse-studio-pending')
      setNotice('تعذر فتح مثال الدرس في المحرر.')
    }
  }, [])

  // The preview frame is a same-origin host page with its own sealed policy (public/preview-host.html).
  // The composed document is handed to it by postMessage; the frame keeps sandbox="allow-scripts"
  // with no allow-same-origin, so the learner's page runs with an opaque origin.
  const postPreview = (documentHtml: string, assertion = '') => {
    const frame = frameRef.current?.contentWindow
    if (!frame) return
    frame.postMessage({ type: 'codeverse-preview', html: documentHtml, assertion }, '*')
  }
  // The host writes the document once and is then replaced by it, so every preview is a fresh frame:
  // a change bumps the key, the frame reloads, and onLoad hands over the final document and its
  // assertion in one message. Posting on every state change delivered the document first and the
  // assertion second, and the host had already been replaced by the time the second arrived.
  const [previewKey, setPreviewKey] = useState(0)
  const previewRef = useRef({ html: '', assertion: '' })
  useEffect(() => {
    previewRef.current = { html: previewDocument, assertion: previewAssertion }
    setPreviewKey(key => key + 1)
  }, [previewDocument, previewAssertion])

  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return
      if (event.data && event.data.type === 'codeverse-assert') {
        // An answer to an older request is not this check's answer.
        if (Number(event.data.requestId ?? 0) !== assertRequestId.current) return
        const incoming = (event.data.result ?? {}) as { ok?: boolean; kind?: string; detail?: string }
        const waiter = assertWaiter.current
        assertWaiter.current = null
        waiter?.(incoming)
        const result = incoming
        const check: StudioCheck = { id: 'render', label: String(result.detail ?? 'فحص الصفحة'), ok: Boolean(result.ok) }
        setTaskChecks([check])
        setPageCheckRunning(false)
        setNotice(check.ok ? 'الفحص نجح: الصفحة فيها اللي الدرس بيطلبه.' : 'الفحص مطلوبش: ' + check.label)
        return
      }
      if (!event.data || event.data.type !== 'codeverse-console') return
      setOutput(current => (current.startsWith('جاري التنفيذ داخل إطار معزول') ? '' : current) + '\n' + String(event.data.value).slice(0, 4000))
    }
    window.addEventListener('message', listener)
    return () => window.removeEventListener('message', listener)
  }, [])

  useEffect(() => () => { pythonWorkerRef.current?.terminate(); jsWorkerRef.current?.terminate() }, [])

  const updateProject = (updater: (project: StudioProject) => StudioProject) => {
    setProjects(current => current.map(project => project.id === activeProjectId ? updater({ ...project, updatedAt: Date.now() }) : project))
  }
  const createProject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = newProjectName.trim()
    if (!name) return
    if (projects.length >= 100) { setNotice('وصلت إلى الحد الأقصى وهو 100 مشروع.'); return }
    // A template is a whole project; the language list is for an empty project in one language.
    const template = findTemplate(templateId)
    const files = template
      ? template.files.map(file => ({ id: makeId(), name: file.name, language: file.language, content: file.content }))
      : starterFiles(language)
    const projectLanguage = template ? template.language : language
    const project: StudioProject = { id: makeId(), name: name.slice(0, 80), language: projectLanguage, files, folders: [], activeFileId: files[0].id, updatedAt: Date.now() }
    setProjects(current => [project, ...current])
    setActiveProjectId(project.id)
    setActiveFolder('*')
    setFileSearch('')
    setNewProjectName('')
    setShowNewProject(false)
    setOutput('تم إنشاء المشروع. تعديلاتك تُحفظ تلقائيًا على هذا الجهاز.')
    setPreviewDocument('')
  }
  const updateFileContent = (fileId: string, content: string) => {
    updateProject(project => ({ ...project, files: project.files.map(file => file.id === fileId ? { ...file, content } : file) }))
  }

  const updateActiveFile = (content: string) => {
    if (!activeProject || !activeFile) return
    updateProject(project => ({ ...project, files: project.files.map(file => file.id === activeFile.id ? { ...file, content } : file) }))
  }
  const selectFile = (fileId: string) => {
    if (activeProject) {
      const file = activeProject.files.find(item => item.id === fileId)
      setActiveFolder(file?.folder ?? '')
      updateProject(project => ({ ...project, activeFileId: fileId }))
    }
  }
  const selectFolder = (folder: string) => {
    setActiveFolder(folder)
    setFileSearch('')
    if (!activeProject) return
    const first = activeProject.files.find(file => folder === '*' || (file.folder ?? '') === folder)
    if (first) updateProject(project => ({ ...project, activeFileId: first.id }))
  }
  const createFolder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeProject) return
    const name = newFolderName.trim()
    if (!name || name.length > 40 || /[\\/:*?"<>|]/.test(name)) { setNotice('اكتب اسم مجلد صالحًا بحد أقصى 40 حرفًا.'); return }
    if ((activeProject.folders ?? []).some(folder => folder.toLowerCase() === name.toLowerCase())) { setNotice('يوجد مجلد بهذا الاسم بالفعل.'); return }
    updateProject(project => ({ ...project, folders: [...(project.folders ?? []), name] }))
    setActiveFolder(name)
    setNewFolderName('')
    setShowFolderForm(false)
    setNotice('تم إنشاء المجلد داخل المشروع.')
  }
  const addFile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeProject) return
    const name = newFileName.trim()
    if (!name || name.length > 100 || /[\\/:*?"<>|]/.test(name)) { setNotice('اكتب اسم ملف صالحًا، بحد أقصى 100 حرف.'); return }
    const targetFolder = activeFolder === '*' ? '' : activeFolder
    if (activeProject.files.some(file => (file.folder ?? '') === targetFolder && file.name.toLowerCase() === name.toLowerCase())) { setNotice('يوجد ملف بهذا الاسم بالفعل.'); return }
    const ext = name.split('.').pop()?.toLowerCase() ?? ''
    const fileLanguage = ({ html: 'HTML', htm: 'HTML', css: 'CSS', js: 'JavaScript', ts: 'TypeScript', py: 'Python', java: 'Java', kt: 'Kotlin', cpp: 'C++', h: 'C++', cs: 'C#', sql: 'SQL', php: 'PHP', go: 'Go', rs: 'Rust', sh: 'Bash' } as Record<string, string>)[ext] ?? activeProject.language
    const file: StudioFile = { id: makeId(), name, language: fileLanguage, content: '', ...(targetFolder ? { folder: targetFolder } : {}) }
    updateProject(project => ({ ...project, files: [...project.files, file], activeFileId: file.id }))
    setNewFileName('')
    setActiveFolder(targetFolder)
    setShowFileForm(false)
    setNotice('تمت إضافة الملف.')
  }
  const deleteFile = (fileId: string) => {
    if (!activeProject || activeProject.files.length <= 1) { setNotice('يجب أن يحتوي المشروع على ملف واحد على الأقل.'); return }
    updateProject(project => {
      const files = project.files.filter(file => file.id !== fileId)
      return { ...project, files, activeFileId: project.activeFileId === fileId ? files[0].id : project.activeFileId }
    })
  }
  const deleteProject = (projectId: string) => {
    const next = projects.find(project => project.id !== projectId)
    setProjects(current => current.filter(project => project.id !== projectId))
    if (activeProjectId === projectId) {
      setActiveProjectId(next?.id ?? '')
      setPreviewDocument('')
      setOutput('تم حذف المشروع من هذا الجهاز.')
    }
  }

  const saveRevision = () => {
    if (!activeFile) return
    setRevisions(current => {
      if (current[0]?.fileId === activeFile.id && current[0]?.content === activeFile.content) return current
      return [{ id: makeId(), fileId: activeFile.id, content: activeFile.content, createdAt: Date.now() }, ...current].slice(0, 20)
    })
    setNotice('تم حفظ نسخة من الملف الحالي.')
  }
  const restoreRevision = (revision: StudioRevision) => {
    if (!activeProject || !activeFile) return
    updateProject(project => ({ ...project, files: project.files.map(file => file.id === revision.fileId ? { ...file, content: revision.content } : file) }))
    setShowHistory(false)
    setNotice('تمت استعادة النسخة المحددة. النسخة الحالية ستظل محفوظة ضمن سجل النسخ.')
  }

  const stopPython = () => {
    pythonWorkerRef.current?.terminate()
    pythonWorkerRef.current = null
    setPythonBusy(false)
    setOutput('تم إيقاف تنفيذ Python.')
  }

  // JavaScript runs in a Worker on the app's own page, not inside the preview frame. A sandboxed
  // frame has an opaque origin, and Chrome refuses to start a blob Worker from one, so the old
  // version produced no output at all and an endless loop simply kept the console saying «جاري
  // التنفيذ». The preview frame stays sandbox="allow-scripts" for the project's HTML; code runs in
  // a worker that has no DOM, and it is terminated when the time limit or the stop button says so.
  const runJavaScriptSandbox = (sourceCode: string, label: string) => {
    jsWorkerRef.current?.terminate()
    const workerSource = [
      JS_SANDBOX_NETWORK_GUARD,
      'const format = value => { try { return typeof value === "string" ? value : JSON.stringify(value) ?? String(value) } catch { return String(value) } };',
      'const emit = (level, values) => self.postMessage({ type: "log", value: level + values.map(format).join(" ") });',
      'const console = { log: (...values) => emit("", values), info: (...values) => emit("", values), warn: (...values) => emit("WARN: ", values), error: (...values) => emit("ERROR: ", values) };',
      'self.addEventListener("unhandledrejection", event => self.postMessage({ type: "error", value: "Unhandled rejection: " + String(event.reason) }));',
      '(async () => { try {',
      sourceCode,
      'self.postMessage({ type: "done" });',
      '} catch (error) { self.postMessage({ type: "error", value: error && error.name ? error.name + ": " + error.message : String(error) }); } })();',
    ].join(String.fromCharCode(10))
    let worker: Worker
    try {
      const url = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }))
      worker = new Worker(url)
      URL.revokeObjectURL(url)
    } catch (error) {
      setOutput('تعذر تشغيل الكود داخل عامل معزول: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'))
      return
    }
    jsWorkerRef.current = worker
    setActiveTab('console')
    setOutput(label === 'TypeScript'
      ? 'يتم تشغيل TypeScript بعد تحويله محليًا. فحص الأنواع الكامل غير مشمول في هذا التشغيل.'
      : 'جاري التنفيذ داخل عامل معزول...')
    let finished = false
    let printed = 0
    const OUTPUT_LIMIT = 60000
    const finish = (message: string, terminate = true) => {
      if (finished) return
      finished = true
      window.clearTimeout(timer)
      if (terminate) {
        worker.terminate()
        if (jsWorkerRef.current === worker) jsWorkerRef.current = null
      }
      if (message) setOutput(current => current + (current ? '\n' : '') + message)
    }
    // Four seconds: the plan asks for an endless loop to stop within about five without freezing.
    const timer = window.setTimeout(() => finish('تم إيقاف التنفيذ تلقائيًا بعد 4 ثوانٍ لحماية التطبيق من الحلقات اللانهائية.'), 4000)
    worker.onmessage = event => {
      const data = (event.data ?? {}) as { type?: string; value?: string }
      if (data.type === 'log' || data.type === 'error') {
        const text = String(data.value ?? '').slice(0, 4000)
        printed += text.length
        if (printed > OUTPUT_LIMIT) {
          finish('تم إيقاف التنفيذ: المخرجات تجاوزت الحد المسموح.', true)
          return
        }
        setOutput(current => (current ? current + '\n' : '') + text)
        return
      }
      if (data.type === 'done') finish('انتهى التنفيذ.')
    }
    worker.onerror = event => finish('خطأ في العامل: ' + (event.message || 'خطأ غير معروف'))
  }

  // The on-screen keyboard shrinks the visible area without changing the layout viewport, so the
  // editor follows visualViewport instead of assuming the full height is usable.
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const apply = () => document.documentElement.style.setProperty('--studio-viewport', Math.round(viewport.height) + 'px')
    apply()
    viewport.addEventListener('resize', apply)
    viewport.addEventListener('scroll', apply)
    return () => {
      viewport.removeEventListener('resize', apply)
      viewport.removeEventListener('scroll', apply)
      document.documentElement.style.removeProperty('--studio-viewport')
    }
  }, [])

  // Typing on a phone keyboard: the characters this curriculum needs most, one tap each, and the
  // editor itself stays left-to-right even inside an Arabic interface.
  const insertAtCursor = (text: string) => {
    const view = editorRef.current?.view
    if (!view) return
    view.dispatch(view.state.replaceSelection(text))
    view.focus()
  }
  const historyStep = (direction: 'undo' | 'redo') => {
    const view = editorRef.current?.view
    if (!view) return
    if (direction === 'undo') undo(view)
    else redo(view)
    view.focus()
  }
  const symbols: { label: string; insert: string }[] = [
    { label: '\u21e5', insert: '  ' },
    { label: '{', insert: '{' }, { label: '}', insert: '}' },
    { label: '(', insert: '(' }, { label: ')', insert: ')' },
    { label: '[', insert: '[' }, { label: ']', insert: ']' },
    { label: '"', insert: '"' }, { label: "'", insert: "'" },
    { label: ';', insert: ';' }, { label: ':', insert: ':' },
    { label: '=', insert: '=' }, { label: '===', insert: '===' },
    { label: '<', insert: '<' }, { label: '>', insert: '>' },
    { label: '/', insert: '/' }, { label: '\u21b5', insert: '\n' },
  ]

  const runCode = () => {
    if (!activeProject || !activeFile) return

    if (activeFile.language === 'Python') {
      const worker = pythonWorkerRef.current ?? new Worker(new URL('../workers/python.worker.ts', import.meta.url), { type: 'module' })
      pythonWorkerRef.current = worker
      setPythonBusy(true)
      setActiveTab('console')
      setPreviewDocument('')
      setOutput('يتم تجهيز بيئة Python المضمنة. أول تشغيل قد يستغرق وقتًا إضافيًا...')
      let finished = false
      let executionTimer: number | null = null
      const finish = (message: string, terminate = false) => {
        if (finished) return
        finished = true
        window.clearTimeout(startupTimer)
        if (executionTimer !== null) window.clearTimeout(executionTimer)
        setPythonBusy(false)
        setOutput(message)
        if (terminate) {
          worker.terminate()
          if (pythonWorkerRef.current === worker) pythonWorkerRef.current = null
        }
      }
      const startupTimer = window.setTimeout(() => finish('انتهت مهلة بدء Python بعد 60 ثانية. تحقق من ملفات Runtime ثم أعد المحاولة.', true), 60000)
      worker.onmessage = event => {
        const data = event.data as { type?: string; version?: string; stdout?: string; stderr?: string; result?: string; message?: string }
        if (data.type === 'loading') {
          setOutput('يتم تحميل مفسّر Python المحلي...')
          return
        }
        if (data.type === 'ready') {
          setOutput('بيئة Python جاهزة · ' + (data.version || 'Pyodide'))
          return
        }
        if (data.type === 'running') {
          window.clearTimeout(startupTimer)
          executionTimer = window.setTimeout(() => finish('تم إيقاف التنفيذ تلقائيًا بعد 4.5 ثانية لحماية التطبيق من الحلقات اللانهائية.', true), 4500)
          setOutput('جاري تنفيذ الكود داخل Web Worker...')
          return
        }
        if (data.type === 'complete') {
          const sections = [
            data.stdout ? 'STDOUT\n' + data.stdout : '',
            data.stderr ? 'STDERR\n' + data.stderr : '',
            data.result ? 'RESULT\n' + data.result : '',
          ].filter(Boolean)
          finish(sections.join('\n\n') || 'اكتمل التنفيذ. لم ينتج الكود مخرجات.')
          return
        }
        if (data.type === 'error') finish('PYTHON ERROR\n' + (data.message || 'تعذر تنفيذ الكود.'))
      }
      worker.onerror = event => finish('تعذر تشغيل بيئة Python: ' + (event.message || 'Worker error'), true)
      try {
        worker.postMessage({ type: 'run', code: activeFile.content })
      } catch (error) {
        finish(error instanceof Error ? error.message : 'تعذر إرسال الكود إلى بيئة Python.', true)
      }
      return
    }
    const htmlFile = activeProject.files.find(file => file.language === 'HTML' || file.name.endsWith('.html'))
    if (activeFile.language === 'HTML' || htmlFile) {
      const securedDocument = composeWebDocument(activeProject)
      previewStartedAt.current = performance.now()
      setPreviewTime(null)
      setPreviewDocument(securedDocument)
      setActiveTab('preview')
      setOutput('تم تحديث المعاينة داخل إطار معزول. طلبات الشبكة الخارجية والوصول إلى بيانات التطبيق محظوران.')
      return
    }
    if (activeFile.language === 'TypeScript') {
      setOutput('جارٍ تحميل محوّل TypeScript المحلي...')
      setActiveTab('console')
      setPreviewDocument('')
      void import('typescript').then(ts => {
        const result = ts.transpileModule(activeFile.content, {
          compilerOptions: {
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.None,
            strict: true,
            removeComments: true,
            skipLibCheck: true,
          },
          reportDiagnostics: true,
        })
        const errors = (result.diagnostics ?? []).filter(item => item.category === ts.DiagnosticCategory.Error)
        if (errors.length) {
          const details = errors.slice(0, 8).map(item => {
            const message = ts.flattenDiagnosticMessageText(item.messageText, String.fromCharCode(10))
            if (item.file && item.start !== undefined) {
              const location = item.file.getLineAndCharacterOfPosition(item.start)
              return 'سطر ' + (location.line + 1) + ': ' + message
            }
            return message
          })
          setOutput('TYPESCRIPT SYNTAX ERROR' + String.fromCharCode(10) + details.join(String.fromCharCode(10)))
          return
        }
        const hasModuleSyntax = result.outputText.split(String.fromCharCode(10)).some(line => {
          const trimmed = line.trimStart()
          return ['import ', 'import\\t', 'import{', 'import(', 'export ', 'export{'].some(prefix => trimmed.startsWith(prefix))
        })
        if (hasModuleSyntax) {
          setOutput('تشغيل TypeScript الحالي مخصص لملف واحد، ولا يدعم وحدات import/export متعددة الملفات بعد.')
          return
        }
        runJavaScriptSandbox(result.outputText, 'TypeScript')
      }).catch(error => {
        setOutput('تعذر تحميل محوّل TypeScript: ' + (error instanceof Error ? error.message : 'خطأ غير معروف.'))
      })
      return
    }
    if (activeFile.language === 'JavaScript') {
      runJavaScriptSandbox(activeFile.content, 'JavaScript')
      return
    }
    setNotice('محرر ' + activeFile.language + ' جاهز، لكن بيئة تشغيل هذه اللغة لم تُربط بعد. لن أعرض نتيجة وهمية.')
  }

  // JSON moves a project between installs; ZIP is the project's real files, for an editor on a
  // computer. Both go through the app's filesystem and share sheet, never a download link.
  const projectFileName = (extension: string) => {
    const safeName = (activeProject?.name ?? 'codeverse-project').replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '')
    return (safeName || 'codeverse-project') + extension
  }
  // Hand the code and the last error to the assistant. There is a hard limit on what leaves the
  // editor, the learner sees what will be shared, and nothing is sent until they press send.
  const askAssistantAboutCode = () => {
    if (!activeProject || !activeFile) return
    if (!onAskAssistant) { setNotice('المساعد مش متاح في الصفحة دي.'); return }
    const CODE_LIMIT = 4000
    const OUTPUT_LIMIT = 1500
    const code = activeFile.content.length > CODE_LIMIT
      ? activeFile.content.slice(0, CODE_LIMIT) + '\n... (الكود اتقص عند ' + CODE_LIMIT + ' حرف)'
      : activeFile.content
    const consoleText = output.length > OUTPUT_LIMIT ? output.slice(-OUTPUT_LIMIT) : output
    const parts = [
      'ساعدني في الملف ' + activeFile.name + ' من مشروع «' + activeProject.name + '».',
      '',
      'الكود:',
      '```' + (activeFile.language || '') + '\n' + code + '\n```',
    ]
    if (consoleText.trim()) parts.push('', 'آخر مخرجات / خطأ من التشغيل:', '```\n' + consoleText + '\n```')
    parts.push('', 'هتوصل للمساعد: الكود والمخرجات بس، من غير أي بيانات تانية من جهازك. راجعهم قبل الإرسال.')
    onAskAssistant(parts.join('\n'))
    setNotice('الكود والمخرجات اتحطوا في المساعد. راجعهم وبعدين ابعتهم.')
  }

  const exportProject = async (format: 'json' | 'zip') => {
    if (!activeProject) return
    setNotice(format === 'zip' ? 'يتم تجهيز ملفات المشروع...' : 'يتم تجهيز ملف المشروع...')
    if (format === 'zip') {
      const files: StudioExportFile[] = activeProject.files.map(file => ({
        path: (file.folder ? file.folder + '/' : '') + file.name,
        content: file.content,
      }))
      const result = await exportProjectZip(activeProject.name, files)
      setNotice(result.message)
      return
    }
    const payload = JSON.stringify({ format: 'CODEVERSE_STUDIO_PROJECT', version: 2, project: activeProject, revisions: revisions.filter(item => activeProject.files.some(file => file.id === item.fileId)) }, null, 2)
    const outcome = await exportFile(payload, projectFileName('.json'))
    setNotice(outcome === 'shared' || outcome === 'saved'
      ? 'تم تجهيز ملف المشروع.'
      : outcome === 'cancelled' ? 'تم إلغاء المشاركة، ولم يُحفظ الملف.' : explainExportFailure())
  }
  const importProject = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('حجم الملف أكبر من 10 MB.')
      const data: unknown = JSON.parse(await file.text())
      if (!data || typeof data !== 'object' || !('format' in data) || !('project' in data) || data.format !== 'CODEVERSE_STUDIO_PROJECT') throw new Error('ملف المشروع غير صالح.')
      const project = data.project as StudioProject
      if (typeof project.id !== 'string' || typeof project.name !== 'string' || !Array.isArray(project.files) || project.files.length < 1 || project.files.length > 50) throw new Error('بنية المشروع غير صالحة.')
      const validFiles = project.files.filter(file => file && typeof file.id === 'string' && file.id.length > 0 && typeof file.name === 'string' && file.name.trim().length > 0 && typeof file.language === 'string' && typeof file.content === 'string' && file.name.length <= 100 && file.content.length <= 200000 && (!('folder' in file) || typeof file.folder === 'string'))
      if (validFiles.length !== project.files.length) throw new Error('بعض ملفات المشروع غير صالحة.')
      if (new Set(validFiles.map(file => file.id)).size !== validFiles.length) throw new Error('معرّفات الملفات داخل النسخة الاحتياطية مكررة.')
      const fileIdMap = new Map<string, string>()
      const files: StudioFile[] = validFiles.map(sourceFile => {
        const id = makeId()
        fileIdMap.set(sourceFile.id, id)
        return { ...sourceFile, id }
      })
      const folders = Array.isArray(project.folders) ? project.folders.filter((folder): folder is string => typeof folder === 'string' && folder.length > 0 && folder.length <= 40 && !/[\\/:*?"<>|]/.test(folder)).slice(0, 50) : []
      const imported: StudioProject = { id: makeId(), name: project.name.slice(0, 80), language: supportedLanguages.includes(project.language) ? project.language : 'JavaScript', files, folders, activeFileId: fileIdMap.get(project.activeFileId) ?? files[0].id, updatedAt: Date.now() }
      if ('revisions' in data && Array.isArray(data.revisions)) {
        const importedRevisions = data.revisions.filter((item): item is StudioRevision => !!item && typeof item === 'object' &&
          'id' in item && typeof item.id === 'string' && 'fileId' in item && typeof item.fileId === 'string' &&
          fileIdMap.has(item.fileId) && 'content' in item && typeof item.content === 'string' &&
          item.content.length <= 200000 && 'createdAt' in item && typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)).slice(0, 20)
          .map(item => ({ ...item, id: makeId(), fileId: fileIdMap.get(item.fileId)! }))
        setRevisions(current => [...importedRevisions, ...current].slice(0, 20))
      }
      setProjects(current => [imported, ...current].slice(0, 100))
      setActiveProjectId(imported.id)
      setActiveFolder('*')
      setFileSearch('')
      setShowHistory(false)
      setNotice('تم استيراد المشروع بنجاح.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'تعذر استيراد المشروع.') }
    finally { event.target.value = '' }
  }

  const editorExtensions = useMemo(() => editorExtension ? [editorExtension] : [], [editorExtension])

  const webHtmlFile = activeProject?.files.find(file => file.language === 'HTML' || file.name.endsWith('.html')) ?? null
  const webLanguageFiles = useMemo(() => {
    if (!activeProject || !webHtmlFile) return [] as StudioFile[]
    return (['HTML', 'CSS', 'JavaScript'] as const)
      .map(language => activeProject.files.find(file => file.language === language) ?? null)
      .filter((file): file is StudioFile => !!file)
  }, [activeProject, webHtmlFile])

  // A web project previews itself as he types: the frame shows the document he is
  // writing, not a snapshot from the last time he pressed run.
  useEffect(() => {
    if (!activeProject || !webHtmlFile) return
    const handle = window.setTimeout(() => {
      previewStartedAt.current = performance.now()
      setPreviewDocument(composeWebDocument(activeProject))
    }, 500)
    return () => window.clearTimeout(handle)
  }, [activeProject, webHtmlFile])

  return (
    <section className="content-page code-studio-page">
      <div className="page-heading studio-page-heading"><div><span className="section-kicker">CODEVERSE IDE</span><h1>المحرر الرئيسي<span>.</span></h1><p>بيئة كتابة مشاريع متعددة الملفات، مع حفظ تلقائي محلي ومعاينة الويب وتشغيل Python محليًا.</p></div>{onBackToLesson && <button type="button" className="studio-back-lesson" onClick={onBackToLesson}><ArrowRight size={16} /> الرجوع إلى الدرس</button>}</div>
      <div className="studio-layout">
        <aside className="studio-project-rail">
          <div className="studio-rail-head"><div><strong>مشاريعي</strong><small>{projects.length} مشروع محفوظ</small></div><button type="button" className="studio-square-button" onClick={() => setShowNewProject(true)} aria-label="مشروع جديد"><Plus size={17} /></button></div>
          <button type="button" className="studio-create-button" onClick={() => setShowNewProject(true)}><FolderPlus size={16} /> مشروع جديد</button>
          <div className="studio-project-list">
            {projects.map(project => <Fragment key={project.id}>
              <div className={'studio-project-item ' + (project.id === activeProjectId ? 'active' : '')}>
              <button type="button" onClick={() => { setActiveProjectId(project.id); setActiveFolder('*'); setFileSearch('') }}><Code2 size={15} /><span>{project.name}</span><small>{project.files.length}</small></button>
              <button type="button" className="studio-delete-project" onClick={() => setPendingDelete({ kind: 'project', id: project.id })} aria-label={'حذف ' + project.name}><Trash2 size={13} /></button>
            </div>
              {pendingDelete?.kind === 'project' && pendingDelete.id === project.id && <div className="studio-confirm" role="alertdialog" aria-label={'تأكيد حذف ' + project.name}>
                <span>«{project.name}» وكل ملفاته هيتحذفوا من الجهاز، ومش هيرجعوا.</span>
                <div>
                  <button type="button" className="studio-confirm-danger" onClick={() => { deleteProject(project.id); setPendingDelete(null) }}>أيوة، احذفه</button>
                  <button type="button" className="studio-confirm-plain" onClick={() => setPendingDelete(null)}>لا، سيبه</button>
                </div>
              </div>}
            </Fragment>)}
            {projects.length === 0 && <p className="studio-empty-mini">لا توجد مشاريع بعد. أنشئ مشروعك الأول.</p>}
          </div>
          <div className="studio-rail-foot"><span>تخزين محلي</span><button type="button" onClick={() => importRef.current?.click()}><Upload size={13} /> استيراد مشروع</button><input ref={importRef} type="file" accept="application/json,.json" hidden onChange={importProject} /></div>
        </aside>
        <div className="studio-workbench">
          {!activeProject ? <div className="studio-welcome"><div className="studio-welcome-icon"><Code2 size={32} /></div><button type="button" className="primary-button" onClick={() => setShowNewProject(true)}><FolderPlus size={16} /> إنشاء مشروع</button></div> : <>
            <div className="studio-toolbar"><div className="studio-project-title"><span className="studio-live-dot" /><div><strong>{activeProject.name}</strong><small>{activeProject.language} · {activeProject.files.length} ملفات</small></div></div><div className="studio-toolbar-actions"><button type="button" className="studio-tool-button" onClick={() => void exportProject('zip')}><Download size={14} /> تصدير ZIP</button><button type="button" className="studio-tool-button" onClick={() => void exportProject('json')}><Download size={14} /> نسخة JSON</button><button type="button" className="studio-tool-button" onClick={askAssistantAboutCode}><Bot size={14} /> اسأل المساعد</button><button type="button" className="studio-tool-button" onClick={() => setShowHistory(true)}><History size={14} /> سجل النسخ</button>{pythonBusy && <button type="button" className="studio-stop-button" onClick={stopPython}><Square size={13} fill="currentColor" /> إيقاف التنفيذ</button>}<button type="button" className="studio-run-button" onClick={runCode}><Play size={14} fill="currentColor" /> تشغيل / معاينة</button></div></div>
            <div className="studio-folderbar"><button type="button" className={activeFolder === '*' ? 'active' : ''} onClick={() => selectFolder('*')}>كل الملفات</button><button type="button" className={activeFolder === '' ? 'active' : ''} onClick={() => selectFolder('')}>الجذر</button>{(activeProject.folders ?? []).map(folder => <button type="button" key={folder} className={activeFolder === folder ? 'active' : ''} onClick={() => selectFolder(folder)}>{folder}</button>)}<button type="button" className="studio-folder-create" onClick={() => setShowFolderForm(true)}><FolderPlus size={13}/> مجلد جديد</button><input type="search" value={fileSearch} onChange={event => setFileSearch(event.target.value)} placeholder="بحث داخل أسماء ومحتوى الملفات..." aria-label="بحث عن ملف داخل المشروع" /></div><div className="studio-filebar"><div className="studio-tabs">{visibleFiles.map(file => <button type="button" key={file.id} className={'studio-file-tab ' + (file.id === activeFile?.id ? 'active' : '')} onClick={() => selectFile(file.id)}><span className="studio-file-dot" /><span className="studio-file-name" dir="ltr">{file.name}</span>{activeProject.files.length > 1 && <span className="studio-file-remove" role="button" aria-label={'حذف ' + file.name} onClick={event => { event.stopPropagation(); setPendingDelete({ kind: 'file', id: file.id }) }}><X size={11} /></span>}</button>)}{visibleFiles.length === 0 && <small className="studio-no-files">لا توجد ملفات في هذا العرض.</small>}</div><button type="button" className="studio-add-file" onClick={() => setShowFileForm(true)}><FilePlus2 size={14} /> ملف</button></div>
            {pendingDelete?.kind === 'file' && activeProject && (() => {
              const target = activeProject.files.find(file => file.id === pendingDelete.id)
              if (!target) return null
              return <div className="studio-confirm" role="alertdialog" aria-label={'تأكيد حذف ' + target.name}>
                <span>«{target.name}» هيتحذف من المشروع، ومش هيرجع.</span>
                <div>
                  <button type="button" className="studio-confirm-danger" onClick={() => { deleteFile(target.id); setPendingDelete(null) }}>أيوة، احذفه</button>
                  <button type="button" className="studio-confirm-plain" onClick={() => setPendingDelete(null)}>لا، سيبه</button>
                </div>
              </div>
            })()}
            {webLanguageFiles.length > 1 && <div className="studio-web-panes" role="group" aria-label="لوحات المشروع">
              <div className="studio-panes-head"><strong>ملفات المشروع</strong><span>ثلاث لوحات، والمعاينة تتحدث أثناء الكتابة</span><button type="button" className="studio-pane studio-pane-preview" onClick={() => { setActiveTab('preview'); document.querySelector('.studio-output')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>معاينة مباشرة</button></div>
              {webLanguageFiles.map(file => <section className={'studio-web-pane' + (file.id === activeFile?.id ? ' active' : '')} key={file.id} onFocusCapture={() => selectFile(file.id)}>
                <header onClick={() => selectFile(file.id)}><span className={'studio-pane-dot ' + file.language.toLowerCase()} /><strong>{file.language === 'JavaScript' ? 'JavaScript' : file.language}</strong><small>{file.name}</small></header>
                <div className="studio-pane-code" dir="ltr">
                  <CodeMirror value={file.content} height="clamp(120px, 18vh, 190px)" theme={oneDark} extensions={editorExtensions} onChange={value => updateFileContent(file.id, value)} basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true, autocompletion: true, bracketMatching: true, closeBrackets: true }} />
                </div>
              </section>)}
            </div>}
            {activeFile && visibleFiles.some(file => file.id === activeFile.id) && webLanguageFiles.length < 2 && <div className={'studio-editor-wrap' + (fullScreen ? ' studio-editor-full' : '')} dir="ltr" style={{ fontSize: editorFontSize + 'px' }}><CodeMirror ref={editorRef} value={activeFile.content} height={fullScreen ? 'calc(var(--studio-viewport, 100vh) - 190px)' : 'clamp(220px, 42vh, 430px)'} theme={oneDark} extensions={editorExtensions} onChange={updateActiveFile} basicSetup={{ lineNumbers: true, foldGutter: true, highlightActiveLine: true, highlightActiveLineGutter: true, autocompletion: true, bracketMatching: true, closeBrackets: true }} /> </div>}
            {!(activeFile && visibleFiles.some(file => file.id === activeFile.id)) && <div className="studio-no-files-state">لا توجد ملفات تطابق المجلد أو البحث الحالي. أضف ملفًا أو غيّر التصفية.</div>}

            {activeFile && visibleFiles.some(file => file.id === activeFile.id) && <div className="studio-mobile-bar">
              <div className="studio-mobile-group" role="group" aria-label="تراجع وإعادة">
                <button type="button" onClick={() => historyStep('undo')} aria-label="تراجع"><Undo2 size={16} /></button>
                <button type="button" onClick={() => historyStep('redo')} aria-label="إعادة"><Redo2 size={16} /></button>
                <button type="button" onClick={() => setEditorFontSize(size => Math.max(11, size - 1))} aria-label="تصغير الخط"><Minus size={16} /></button>
                <button type="button" onClick={() => setEditorFontSize(size => Math.min(22, size + 1))} aria-label="تكبير الخط"><Plus size={16} /></button>
                <button type="button" className={fullScreen ? 'is-on' : ''} onClick={() => setFullScreen(value => !value)} aria-label={fullScreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}><Maximize2 size={16} /></button>
              </div>
              <div className="studio-symbols" dir="ltr" role="group" aria-label="رموز سريعة">
                {symbols.map(symbol => <button type="button" key={symbol.label} onClick={() => insertAtCursor(symbol.insert)}>{symbol.label}</button>)}
              </div>
            </div>}
            {activeProject?.lessonId && activeProject.lessonCode && <section className="studio-task" aria-label="مهمة الدرس">
              <div className="studio-task-head"><strong>مهمة الدرس</strong><small>{lessonKind === 'page'
                ? 'افحص الصفحة: العنصر اللي الدرس بيطلبه لازم يكون موجود، والقاعدة اللي بيعلمها لازم تكون متطبقة.'
                : lessonKind === 'css'
                  ? 'افحص الستايل: القاعدة اللي الدرس بيعلمها لازم تكون لسه في ملفك بالقيمة اللي بيقولها.'
                  : 'نفّذ تمرين الدرس: الكود لازم يشتغل من غير خطأ ويطلع نفس مخرجات مثال الدرس.'}</small></div>
              {taskChecks ? <ul className="studio-task-checks">{taskChecks.map(check => <li key={check.id} className={check.ok ? 'ok' : 'no'}>{check.ok ? <Check size={14} /> : <X size={14} />}{check.label}</li>)}</ul> : null}
              {taskExpected !== null && taskActual !== null && taskExpected !== taskActual && <div className="studio-task-diff"><div><small>مخرجات مثال الدرس</small><pre dir="ltr">{taskExpected || '∅'}</pre></div><div><small>مخرجات كودك</small><pre dir="ltr">{taskActual || '∅'}</pre></div></div>}
              {lessonKind === 'page' && <button type="button" className="studio-run-button" disabled={pageCheckRunning} onClick={async () => {
    if (!activeProject || pageCheckRunning) return
    const expectation = deriveDomExpectation(activeProject.lessonCode ?? '', '')
    if (!expectation) { setNotice('مثال الدرس مافيهوش عنصر يتفحص.'); return }
    const documentHtml = composeWebDocument(activeProject)
    if (!documentHtml) { setNotice('محتاج ملف HTML في المشروع علشان الصفحة تتفحص.'); return }
    setTaskChecks(null)
    setPageCheckRunning(true)
    setActiveTab('preview')
    assertRequestId.current += 1
    const answer = new Promise<{ ok?: boolean; kind?: string; detail?: string } | null>(resolve => {
      assertWaiter.current = resolve
      window.setTimeout(() => { if (assertWaiter.current === resolve) { assertWaiter.current = null; resolve(null) } }, 8000)
    })
    setPreviewDocument(documentHtml)
    setPreviewAssertion('<script>' + buildAssertionScript(expectation, assertRequestId.current) + '</' + 'script>')
    setNotice('بيفحص الصفحة داخل المعاينة المعزولة...')
    const result = await answer
    setPageCheckRunning(false)
    if (!result) {
      setTaskChecks([{ id: 'render', label: 'الفحص ماردّش في الوقت المسموح. جرّب تاني، ولو اتكرر بلّغ.', ok: false }])
      setNotice('الفحص ماردّش في الوقت المسموح.')
      return
    }
    const check: StudioCheck = { id: 'render', label: String(result.detail ?? 'فحص الصفحة'), ok: Boolean(result.ok) }
    setTaskChecks([check])
    if (check.ok) {
      if (activeProject.lessonId) noteStudioTaskPassed(lessonKey.academy(activeProject.lessonId))
      setNotice('الفحص نجح: الصفحة فيها اللي الدرس بيطلبه.')
    } else {
      setNotice('الفحص مطلوبش: ' + check.label)
    }
  }}><Check size={14} /> {pageCheckRunning ? 'بيفحص...' : 'افحص الصفحة'}</button>}
  {lessonKind === 'css' && <button type="button" className="studio-run-button" disabled={pageCheckRunning} onClick={() => {
                const checks = checkCssRuleTask(activeProject.lessonCode ?? '', activeProject.files)
                setTaskChecks(checks)
                const passed = checks.every(check => check.ok)
                if (passed) {
                  noteStudioTaskPassed(lessonKey.academy(activeProject.lessonId as string))
                  setNotice('مهمة الدرس نجحت، والدرس اتسجل كمكتمل.')
                } else {
                  setNotice('لسه فيه نقط محتاجة تتظبط. شوف القائمة فوق.')
                }
              }}><Check size={14} /> افحص الستايل</button>}
              {lessonKind === 'none' && <p className="studio-task-none">الدرس ده مش بيتقيّم في المحرر: مثال الدرس مش بيشتغل جوه التطبيق، فمفيش فحص تلقائي. الكتابة في المحرر لسه مفيدة، بس الدرس مش متسجل عليها.</p>}
  {lessonKind === 'script' && <button type="button" className="studio-run-button" disabled={taskRunning} onClick={async () => {
                if (!activeProject?.lessonId || taskRunning) return
                setTaskRunning(true)
                setNotice('بيتحقق: الكود بيشتغل والمخرجات بتتقارن بمثال الدرس...')
                try {
                  const outcome = await evaluateLessonTask(activeProject.lessonCode ?? '', activeProject.files, code => runJavaScript(code, { timeoutMs: 4000 }))
                  setTaskChecks(outcome.checks)
                  setTaskExpected(outcome.expected)
                  setTaskActual(outcome.actual)
                  if (outcome.passed) {
                    noteStudioTaskPassed(lessonKey.academy(activeProject.lessonId as string))
                    setNotice('مهمة الدرس نجحت، والدرس اتسجل كمكتمل.')
                  } else {
                    setNotice('لسه فيه نقط محتاجة تتظبط. شوف القائمة فوق.')
                  }
                } finally {
                  setTaskRunning(false)
                }
              }}><Check size={14} /> {taskRunning ? 'بيتحقق...' : 'تحقق من المهمة'}</button>}
            </section>}
            <div className="studio-diagnostics" role="status"><div className="studio-diagnostics-head"><strong>فحص الكود المبدئي</strong><span className={diagnostics.some(item => item.severity === 'error') ? 'has-errors' : diagnostics.some(item => item.severity === 'warning') ? 'has-warnings' : diagnostics.some(item => item.severity === 'info') ? 'has-info' : 'is-clean'}>{diagnostics.some(item => item.severity === 'error') ? 'يوجد خطأ' : diagnostics.some(item => item.severity === 'warning') ? 'يحتاج مراجعة' : diagnostics.some(item => item.severity === 'info') ? 'فحص محدود' : 'لا توجد أخطاء ظاهرة'}</span></div>{diagnostics.map((item, index) => <p className={'studio-diagnostic-item ' + item.severity} key={index}>{item.message}{item.detail ? <bdi className="studio-diagnostic-detail">{item.detail}</bdi> : null}</p>)}<small>الفحص المبدئي لا يغني عن تشغيل البرنامج أو المترجم الحقيقي.</small></div>
            <div className="studio-output"><div className="studio-output-head"><div><Code2 size={16} /><strong>منطقة التشغيل</strong><span className="studio-output-state">Sandbox</span>{previewTime !== null && <span className="studio-render-time">العارض: {previewTime} ms</span>}</div><div className="studio-output-tabs"><button type="button" className={activeTab === 'console' ? 'active' : ''} onClick={() => setActiveTab('console')}>Console</button><button type="button" className={activeTab === 'preview' ? 'active' : ''} onClick={() => setActiveTab('preview')}>Preview</button><button type="button" onClick={() => { setOutput('تم مسح المخرجات.'); setPreviewDocument('') }}><Trash2 size={12} /></button></div></div>
              {activeTab === 'console' && <pre className="studio-console" dir="ltr">{output}</pre>}<iframe ref={frameRef} className="studio-preview" style={{ display: activeTab === 'preview' ? undefined : 'none' }} title="معاينة المشروع داخل بيئة معزولة" sandbox="allow-scripts" referrerPolicy="no-referrer" key={'frame-' + previewKey} src={'/preview-host.html?v=' + previewKey} onLoad={() => { postPreview(previewRef.current.html, previewRef.current.assertion); if (previewStartedAt.current !== null) { setPreviewTime(Math.max(0, Math.round(performance.now() - previewStartedAt.current))); previewStartedAt.current = null } }} />
            </div>
          </>}
        </div>
      </div>
      {showNewProject && <div className="studio-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowNewProject(false) }}><form className="studio-modal" onSubmit={createProject}><div className="studio-modal-head"><div><span className="section-kicker">NEW PROJECT</span><h2>إنشاء مشروع جديد</h2></div><button type="button" onClick={() => setShowNewProject(false)} aria-label="إغلاق"><X size={18} /></button></div><label>اسم المشروع<input autoFocus value={newProjectName} onChange={event => setNewProjectName(event.target.value)} maxLength={80} placeholder="مثال: أول تطبيق ويب" required /></label><label>ابدأ من قالب<select value={templateId} onChange={event => setTemplateId(event.target.value)}>{studioTemplates.map(template => <option key={template.id} value={template.id}>{template.label} — {template.description}</option>)}<option value="">مشروع فاضي بلغة</option></select></label>
<label>لغة المشروع<select value={language} onChange={event => setLanguage(event.target.value)}>{supportedLanguages.map(item => <option key={item}>{item}</option>)}</select></label><div className="studio-modal-actions"><button type="button" className="studio-tool-button" onClick={() => setShowNewProject(false)}>إلغاء</button><button type="submit" className="studio-run-button"><FolderPlus size={15} /> إنشاء المشروع</button></div></form></div>}
      {showHistory && activeFile && <div className="studio-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowHistory(false) }}><div className="studio-modal studio-history-modal"><div className="studio-modal-head"><div><span className="section-kicker">LOCAL VERSION HISTORY</span><h2>سجل نسخ الملف</h2></div><button type="button" onClick={() => setShowHistory(false)} aria-label="إغلاق"><X size={18}/></button></div><p className="studio-history-description">تُحفظ نسخة تلقائيًا بعد 20 ثانية من توقف التعديل، ويمكنك حفظ نسخة يدويًا.</p><button type="button" className="studio-run-button" onClick={saveRevision}><Check size={14}/> حفظ نسخة الآن</button><div className="studio-history-list">{revisions.filter(item => item.fileId === activeFile.id).slice(0,20).map(item=><article key={item.id}><div><strong>{new Date(item.createdAt).toLocaleString('ar-EG')}</strong><small>{item.content.length.toLocaleString('en-US')} characters</small></div><button type="button" className="studio-tool-button" onClick={()=>restoreRevision(item)}>استعادة هذه النسخة</button></article>)}{!revisions.some(item=>item.fileId===activeFile.id)&&<p className="studio-empty-mini">لا توجد نسخ محفوظة لهذا الملف بعد.</p>}</div></div></div>}
      {showFolderForm && activeProject && <div className="studio-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowFolderForm(false) }}><form className="studio-modal" onSubmit={createFolder}><div className="studio-modal-head"><div><span className="section-kicker">PROJECT FOLDER</span><h2>إنشاء مجلد</h2></div><button type="button" onClick={() => setShowFolderForm(false)} aria-label="إغلاق"><X size={18}/></button></div><label>اسم المجلد<input autoFocus value={newFolderName} onChange={event => setNewFolderName(event.target.value)} maxLength={40} placeholder="مثال: components" required /></label><div className="studio-modal-actions"><button type="button" className="studio-tool-button" onClick={() => setShowFolderForm(false)}>إلغاء</button><button type="submit" className="studio-run-button"><FolderPlus size={15}/> إنشاء المجلد</button></div></form></div>}
      {showFileForm && activeProject && <div className="studio-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowFileForm(false) }}><form className="studio-modal" onSubmit={addFile}><div className="studio-modal-head"><div><span className="section-kicker">PROJECT FILE</span><h2>إضافة ملف</h2></div><button type="button" onClick={() => setShowFileForm(false)} aria-label="إغلاق"><X size={18} /></button></div><label>اسم الملف<input autoFocus value={newFileName} onChange={event => setNewFileName(event.target.value)} maxLength={100} placeholder="مثال: utils.js" required /></label><div className="studio-modal-actions"><button type="button" className="studio-tool-button" onClick={() => setShowFileForm(false)}>إلغاء</button><button type="submit" className="studio-run-button"><FilePlus2 size={15} /> إضافة</button></div></form></div>}
      {notice && <div className="studio-toast" role="status"><span>{notice}</span><button type="button" onClick={() => setNotice('')} aria-label="إغلاق"><X size={14} /></button></div>}
      <div className="studio-save-hint"><Check size={13} /> حفظ تلقائي على هذا الجهاز · لا توجد مزامنة سحابية</div>
    </section>
  )
}
