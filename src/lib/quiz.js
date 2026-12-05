// 개념어 퀴즈 문제 만들기: "[역본] '번역어'의 원어는?" → 원어 4개 중 고르기
// 문제·정답·해설은 모두 용어 DB(data/terms.json)에서만 나온다 (AI 호출 없음).
import { allTerms, isOverlapping } from './terms.js'

// 헷갈리기 쉬운 세 원어: 오답 보기로 먼저 쓴다
const CONFUSING = ['a priori', 'transzendental', 'transzendent']

// DB 전체의 (원어, 번역어, 역본) 줄
const ALL_ROWS = allTerms.flatMap((t) =>
  t.번역어목록.filter((r) => r.역본 && r.번역어).map((r) => ({ 원어: t.원어, 번역어: r.번역어, 역본: r.역본 })),
)

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 보기 4개: 정답 + (같은 번역어가 다른 역본에서 가리키는 원어 → 헷갈리는 세 원어 → 나머지) 순으로 오답
function makeChoices(row) {
  const sameWord = ALL_ROWS.filter((r) => r.번역어 === row.번역어).map((r) => r.원어)
  const pool = [...shuffle(sameWord), ...shuffle(CONFUSING), ...shuffle(allTerms.map((t) => t.원어))]
  const wrong = [...new Set(pool)].filter((o) => o !== row.원어).slice(0, 3)
  return shuffle([row.원어, ...wrong])
}

// 같은 번역어를 다른 역본에서는 다른 원어로 쓰는 경우 (답한 뒤 대조 설명용)
// 예: 백종현 '선험적'(a priori) → [{ 원어: 'transzendental', 역본목록: ['한국칸트학회', '최재희,…'] }]
export function contrastsOf(question) {
  const byOrigin = new Map()
  for (const r of ALL_ROWS) {
    if (r.번역어 !== question.번역어 || r.원어 === question.원어) continue
    byOrigin.set(r.원어, [...(byOrigin.get(r.원어) ?? []), r.역본])
  }
  return [...byOrigin].map(([원어, 역본목록]) => ({ 원어, 역본목록 }))
}

// 틀린 문제 다시 풀기: 순서와 보기 순서를 새로 섞는다
export function retryQuestions(questions) {
  return shuffle(questions).map((q) => ({ ...q, 보기: shuffle(q.보기) }))
}

// 고른 범위·역본에 맞는 줄 (scope: 원어 목록, 없으면 전체 / edition: 역본, 없으면 전체 역본)
function rowsFor(scope, edition) {
  return ALL_ROWS.filter((r) => (!scope || scope.includes(r.원어)) && (!edition || r.역본 === edition))
}

// 낼 수 있는 문제 수 (시작 화면에서 "문제 없음" 안내용)
export function countQuestions(scope = null, edition = null) {
  return rowsFor(scope, edition).length
}

// 문제 만들기. scope: 문제로 낼 원어 목록(없으면 전체), edition: 이 역본의 번역어만(없으면 전체 역본).
// 헷갈리는 번역어(겹침)를 먼저 넣는다.
export function makeQuestions(scope = null, count = 10, edition = null) {
  const rows = shuffle(rowsFor(scope, edition))
  const picked = [...rows.filter((r) => isOverlapping(r.번역어)), ...rows.filter((r) => !isOverlapping(r.번역어))].slice(0, count)
  return shuffle(picked).map((row) => ({ ...row, 보기: makeChoices(row) }))
}
