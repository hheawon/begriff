// 내 단어장: 즐겨찾기한 개념어(원어)와 분석 기록을 이 브라우저(localStorage)에 저장한다.
// 로그인·서버 없음 → 다른 기기나 다른 브라우저와는 공유되지 않는다.
import { useSyncExternalStore } from 'react'

const FAV_KEY = 'begriff:favorites' // ['a priori', ...]
const HISTORY_KEY = 'begriff:history' // [{ id, 저장시각, 결과 }, ...] 최신이 앞
const HISTORY_MAX = 30
const QUIZ_KEY = 'begriff:quiz' // [{ id, 저장시각, 역본, 범위, 문제수, 점수, 틀린문제 }, ...] 최신이 앞
const QUIZ_MAX = 20

// ── localStorage 읽고 쓰기 (사생활 보호 모드 등으로 막혀 있어도 앱이 멈추지 않게) ──
const cache = new Map()

function read(key) {
  if (cache.has(key)) return cache.get(key)
  let value = []
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(parsed)) value = parsed
  } catch {
    // 깨진 값이면 빈 목록으로
  }
  cache.set(key, value)
  return value
}

const listeners = new Set()

function write(key, value) {
  cache.set(key, value)
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장 공간이 꽉 찼거나 막혀 있으면 이번 화면에서만 기억한다
  }
  listeners.forEach((fn) => fn())
}

function subscribe(fn) {
  listeners.add(fn)
  // 다른 창(탭)에서 바꾼 것도 반영
  const onStorage = (e) => {
    if (e.key === FAV_KEY || e.key === HISTORY_KEY || e.key === QUIZ_KEY) {
      cache.delete(e.key)
      fn()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', onStorage)
  }
}

// ── 즐겨찾기 ──
export function useFavorites() {
  return useSyncExternalStore(subscribe, () => read(FAV_KEY))
}

export function toggleFavorite(원어) {
  const list = read(FAV_KEY)
  write(FAV_KEY, list.includes(원어) ? list.filter((w) => w !== 원어) : [원어, ...list])
}

// ── 분석 기록 ──
export function useHistory() {
  return useSyncExternalStore(subscribe, () => read(HISTORY_KEY))
}

// 분석 결과 하나를 기록 맨 앞에 넣는다. 같은 문장·같은 역본이면 옛 기록을 지우고 새로.
export function addHistory(결과) {
  const same = (h) => h.결과.문장 === 결과.문장 && (h.결과.역본 ?? null) === (결과.역본 ?? null)
  const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, 저장시각: Date.now(), 결과 }
  write(HISTORY_KEY, [entry, ...read(HISTORY_KEY).filter((h) => !same(h))].slice(0, HISTORY_MAX))
}

export function removeHistory(id) {
  write(HISTORY_KEY, read(HISTORY_KEY).filter((h) => h.id !== id))
}

export function clearHistory() {
  write(HISTORY_KEY, [])
}

// ── 퀴즈 기록 ──
export function useQuizRecords() {
  return useSyncExternalStore(subscribe, () => read(QUIZ_KEY))
}

// 다 푼 퀴즈 한 판을 기록 맨 앞에 넣는다 (최근 20판까지)
// 역본: 고른 역본(null = 전체), 범위: '전체 개념어' · '담은 개념어' · '틀린 문제 다시 풀기'
// 틀린문제: 다시 풀 수 있게 문제 그대로(원어·번역어·역본·보기) 저장
export function addQuizRecord({ 역본 = null, 범위, 문제수, 점수, 틀린문제 }) {
  const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, 저장시각: Date.now(), 역본, 범위, 문제수, 점수, 틀린문제 }
  write(QUIZ_KEY, [entry, ...read(QUIZ_KEY)].slice(0, QUIZ_MAX))
}

export function removeQuizRecord(id) {
  write(QUIZ_KEY, read(QUIZ_KEY).filter((r) => r.id !== id))
}

export function clearQuizRecords() {
  write(QUIZ_KEY, [])
}

// ── 마지막으로 고른 역본 힌트 (다음에 들어와도 그대로 선택돼 있게) ──
const EDITION_KEY = 'begriff:edition'

// allowed: 지금 고를 수 있는 역본 목록. 저장된 값이 그 안에 없으면(DB에서 빠진 역본 등) null
export function loadEdition(allowed) {
  try {
    const saved = localStorage.getItem(EDITION_KEY)
    return allowed.includes(saved) ? saved : null
  } catch {
    return null
  }
}

export function saveEdition(edition) {
  try {
    localStorage.setItem(EDITION_KEY, edition)
  } catch {
    // 저장이 막혀 있으면 이번 화면에서만 기억
  }
}
