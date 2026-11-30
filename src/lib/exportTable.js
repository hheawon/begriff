// 역본별 대조표 내보내기: CSV 파일 내려받기 · 표 복사(한글·워드·노션·엑셀에 표 모양 그대로 붙여 넣기)
// 내보내는 것은 원어·역자·번역어뿐이다 (번역서 본문은 넣지 않음 — 저작권 규칙).
import { EDITIONS, editionLabel } from './terms.js'
import { copyWithTextarea, copyText } from './copyResult.js'

// 이 개념어들에 번역어가 하나라도 있는 역본만 (화면 표와 같은 기준)
export function editionsFor(terms) {
  return EDITIONS.filter((역본) => terms.some((t) => t.번역어목록.some((r) => r.역본 === 역본)))
}

// 한 칸에 들어갈 번역어들 (중복 없이, DB 순서대로)
export function wordsIn(term, 역본) {
  return [...new Set(term.번역어목록.filter((r) => r.역본 === 역본).map((r) => r.번역어))]
}

// 표 → 2차원 글자 배열. 첫 줄 = 머리글. 빈 칸은 "—"
function toRows(terms) {
  const editions = editionsFor(terms)
  return [
    ['원어', ...editions.map(editionLabel)],
    ...terms.map((t) => [t.원어, ...editions.map((e) => wordsIn(t, e).join(', ') || '—')]),
  ]
}

// ── CSV 내려받기 ──
function csvCell(v) {
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

// fileName 예: '역본별-대조표' → 역본별-대조표.csv. 성공하면 true
export function downloadCsv(terms, fileName) {
  try {
    const csv = toRows(terms).map((row) => row.map(csvCell).join(',')).join('\r\n')
    // 맨 앞 BOM(﻿): 엑셀이 한글을 깨뜨리지 않고 UTF-8로 열게 한다
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${fileName}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return true
  } catch {
    return false
  }
}

// ── 표 복사 ──
function escapeHtml(v) {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// 붙여 넣는 곳이 표를 알아들으면 표(HTML)로, 아니면 탭으로 나눈 글로 들어간다. 성공하면 true
export async function copyTable(terms) {
  const rows = toRows(terms)
  const text = rows.map((row) => row.join('\t')).join('\n')
  const html =
    '<table border="1" style="border-collapse:collapse">' +
    rows
      .map((row, i) => `<tr>${row.map((c) => (i === 0 ? `<th>${escapeHtml(c)}</th>` : `<td>${escapeHtml(c)}</td>`)).join('')}</tr>`)
      .join('') +
    '</table>'

  // 누르는 즉시 복사되는 방법: 복사 순간에 표(HTML)와 글을 함께 넣는다
  const onCopy = (e) => {
    e.clipboardData?.setData('text/html', html)
    e.clipboardData?.setData('text/plain', text)
    e.preventDefault()
  }
  document.addEventListener('copy', onCopy)
  let ok = false
  try {
    ok = copyWithTextarea(text)
  } finally {
    document.removeEventListener('copy', onCopy)
  }
  // 안 되면 글만이라도 (엑셀에는 탭으로 나뉜 글도 표로 들어간다)
  return ok || copyText(text)
}
