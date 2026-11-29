// 분석 결과를 과제·노트·메신저에 붙여 넣을 글로 바꾸고 복사한다.
import { allTerms, editionLabel } from './terms.js'

// 예)
// "그러니까 공간도 … 선험적인 …"
// 역본 힌트: 백종현, 아카넷, 2017
// · 선험적 → a priori (확신 높음 · 원문 B18/B41)
// · 초월적 → 판정 보류 (후보 transzendental / transzendent)
// — 베그리프: 칸트 개념어 대조 도우미 (팀 검증 용어 DB 근거)
export function resultToText(result) {
  const lines = [`"${result.문장}"`]
  if (result.역본) lines.push(`역본 힌트: ${editionLabel(result.역본)}`)

  const seen = new Set() // 같은 단어·같은 판정은 한 번만
  for (const it of result.개념어목록 ?? []) {
    const key = `${it.단어}|${it.판정보류 ? '보류' : it.판정원어}`
    if (seen.has(key)) continue
    seen.add(key)
    if (it.판정보류) {
      lines.push(`· ${it.단어} → 판정 보류 (후보 ${it.후보원어.join(' / ')})`)
    } else {
      const 위치 = allTerms.find((t) => t.원어 === it.판정원어)?.원문위치.join(', ')
      lines.push(`· ${it.단어} → ${it.판정원어} (확신 ${it.확신도}${위치 ? ` · 원문 ${위치}` : ''})`)
    }
  }
  if (seen.size === 0) lines.push('· 용어 DB에 있는 개념어를 찾지 못했습니다.')

  lines.push('— 베그리프: 칸트 개념어 대조 도우미 (팀 검증 용어 DB 근거)')
  return lines.join('\n')
}

// 클립보드에 복사. 성공하면 true
// 버튼을 누른 그 순간에 불러야 한다(브라우저가 "사용자가 누름"일 때만 복사를 허락).
export async function copyText(text) {
  // ① 누르는 즉시 되는 방법을 먼저: 숨은 입력칸에 넣고 복사 (권한 창이 뜨지 않는다)
  if (copyWithTextarea(text)) return true
  // ② 안 되면 클립보드 기능. 권한 창 등으로 응답이 없으면 1.5초 뒤 실패로 (버튼이 멈춘 것처럼 보이지 않게)
  try {
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500))
    await Promise.race([navigator.clipboard.writeText(text), timeout])
    return true
  } catch {
    return false
  }
}

function copyWithTextarea(text) {
  const area = document.createElement('textarea')
  try {
    area.value = text
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(area)
    area.select()
    area.setSelectionRange(0, text.length) // 아이폰
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    area.remove()
  }
}
