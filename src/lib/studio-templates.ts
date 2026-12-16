// The three starter projects. Each is a small, complete thing a learner can run in the preview and
// change, in plain Egyptian Arabic, with no network: the API one answers from a local function so it
// works offline, and says so.

export type StudioTemplateFile = { name: string; language: string; content: string }
export type StudioTemplate = { id: string; label: string; description: string; language: string; files: StudioTemplateFile[] }

export const studioTemplates: StudioTemplate[] = [
  {
    id: 'page',
    label: 'صفحة',
    description: 'صفحة HTML بستايل وسكربت، وأول حاجة تعدّلها بنفسك.',
    language: 'HTML',
    files: [
      {
        name: 'index.html',
        language: 'HTML',
        content: `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>صفحتي الأولى</title>
</head>
<body>
  <main class="card">
    <h1 id="title">مرحبا من CODEVERSE</h1>
    <p>غيّر العنوان ده وشوف المعاينة بتتغير.</p>
    <button id="action">اضغطني</button>
    <p id="result"></p>
  </main>
</body>
</html>`,
      },
      {
        name: 'style.css',
        language: 'CSS',
        content: `body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0b1725;
  color: #eef8f6;
}
.card {
  padding: 2rem;
  border: 1px solid #3a7775;
  border-radius: 1rem;
  background: #14283a;
  text-align: center;
}
button {
  padding: 0.6rem 1.2rem;
  border-radius: 0.6rem;
  border: 0;
  background: #f0a35e;
  font-size: 1rem;
}`,
      },
      {
        name: 'script.js',
        language: 'JavaScript',
        content: `const button = document.querySelector('#action')
const result = document.querySelector('#result')
let count = 0

button.addEventListener('click', () => {
  count = count + 1
  result.textContent = 'ضغطت ' + count + ' مرة'
})`,
      },
    ],
  },
  {
    id: 'game',
    label: 'لعبة بسيطة',
    description: 'لعبة لمس النقطة: اضغط الدايرة بأسرع وقت، والعداد بيزيد.',
    language: 'HTML',
    files: [
      {
        name: 'index.html',
        language: 'HTML',
        content: `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>لعبة النقطة</title>
</head>
<body>
  <main>
    <h1>اضغط الدايرة</h1>
    <p>نقاطك: <strong id="score">0</strong></p>
    <div id="board">
      <button id="dot" aria-label="النقطة">●</button>
    </div>
  </main>
</body>
</html>`,
      },
      {
        name: 'style.css',
        language: 'CSS',
        content: `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0b1725;
  color: #eef8f6;
  text-align: center;
}
#board {
  position: relative;
  height: 60vh;
  margin: 1rem;
  border: 1px dashed #3a7775;
  border-radius: 1rem;
  overflow: hidden;
}
#dot {
  position: absolute;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 0;
  background: #f0a35e;
  font-size: 1.2rem;
  transition: top 0.15s, inset-inline-start 0.15s;
}`,
      },
      {
        name: 'game.js',
        language: 'JavaScript',
        content: `const board = document.querySelector('#board')
const dot = document.querySelector('#dot')
const scoreLabel = document.querySelector('#score')
let score = 0

function move() {
  const maxX = board.clientWidth - dot.clientWidth
  const maxY = board.clientHeight - dot.clientHeight
  dot.style.insetInlineStart = Math.floor(Math.random() * Math.max(1, maxX)) + 'px'
  dot.style.top = Math.floor(Math.random() * Math.max(1, maxY)) + 'px'
}

dot.addEventListener('click', () => {
  score = score + 1
  scoreLabel.textContent = String(score)
  move()
})

move()`,
      },
    ],
  },
  {
    id: 'api',
    label: 'API تجريبي',
    description: 'بيانات جاهزة جوه المشروع، من غير إنترنت: زي ردّ API لكن محلي.',
    language: 'HTML',
    files: [
      {
        name: 'index.html',
        language: 'HTML',
        content: `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>API تجريبي</title>
</head>
<body>
  <main>
    <h1>قائمة الدروس</h1>
    <p>البيانات دي جوه المشروع، مفيش طلب إنترنت.</p>
    <button id="load">هات الدروس</button>
    <ul id="lessons"></ul>
  </main>
</body>
</html>`,
      },
      {
        name: 'style.css',
        language: 'CSS',
        content: `body {
  margin: 0;
  padding: 1.5rem;
  font-family: system-ui, sans-serif;
  background: #0b1725;
  color: #eef8f6;
}
ul {
  padding-inline-start: 1.2rem;
  line-height: 2;
}
button {
  padding: 0.6rem 1.2rem;
  border-radius: 0.6rem;
  border: 0;
  background: #f0a35e;
  font-size: 1rem;
}`,
      },
      {
        name: 'api.js',
        language: 'JavaScript',
        content: `// ردّ زي ما API بيرجّع، لكن من غير شبكة: البيانات محفوظة هنا.
const lessons = [
  { id: 'html-01', title: 'أساسيات HTML' },
  { id: 'css-01', title: 'أساسيات CSS' },
  { id: 'js-01', title: 'أساسيات JavaScript' },
]

function getLessons() {
  return lessons
}

document.querySelector('#load').addEventListener('click', () => {
  const list = document.querySelector('#lessons')
  list.innerHTML = ''
  for (const lesson of getLessons()) {
    const item = document.createElement('li')
    item.textContent = lesson.title
    list.appendChild(item)
  }
})`,
      },
    ],
  },
]

export const findTemplate = (id: string): StudioTemplate | undefined => studioTemplates.find(template => template.id === id)
