// 휴대폰에서 좌우로 밀어 탭 넘기기 (팀 결정)
//   손가락 왼쪽 → 오른쪽: 다음 탭 (문장 분석 → 개념어 사전 → 내 단어장)
//   손가락 오른쪽 → 왼쪽: 이전 탭
// 세로 스크롤, 글자 입력, 옆으로 밀리는 표(역본별 대조표)를 방해하지 않도록 조건을 걸었다.
import { useRef } from 'react'

const MIN_DISTANCE = 70 // 이만큼(px) 이상 옆으로 밀어야 넘어간다
const MAX_TIME = 600 // 이 시간(ms) 안에 끝난 손짓만 (천천히 끄는 것은 무시)

// 손가락이 닿은 곳이 입력칸이거나, 옆으로 스크롤되는 상자 안이면 스와이프로 보지 않는다
function blocked(target) {
  for (let el = target; el && el !== document.body; el = el.parentElement) {
    if (el.matches?.('input, textarea, select, [contenteditable="true"]')) return true
    const overflowX = getComputedStyle(el).overflowX
    if ((overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth) return true
  }
  return false
}

// onSwipe(+1 | -1): +1 = 다음 탭, -1 = 이전 탭. 반환값을 <main {...handlers}>에 붙인다.
export function useSwipe(onSwipe) {
  const start = useRef(null)
  return {
    onTouchStart(e) {
      if (e.touches.length !== 1 || blocked(e.target)) {
        start.current = null
        return
      }
      const t = e.touches[0]
      start.current = { x: t.clientX, y: t.clientY, time: Date.now() }
    },
    onTouchEnd(e) {
      const s = start.current
      start.current = null
      if (!s || Date.now() - s.time > MAX_TIME) return
      if (window.getSelection?.().toString()) return // 글자를 고르던 중이면 무시
      const t = e.changedTouches[0]
      const dx = t.clientX - s.x
      const dy = t.clientY - s.y
      // 옆으로 충분히, 그리고 세로보다 확실히 더 많이 밀었을 때만
      if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return
      onSwipe(dx > 0 ? 1 : -1)
    },
  }
}
