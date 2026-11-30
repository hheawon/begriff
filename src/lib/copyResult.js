// 분석 결과를 과제·노트·메신저에 붙여 넣을 글로 바꾸고 복사한다.
// 입력한 문장만 복사하고, 개념어 바로 뒤에 판정한 원어를 괄호로 붙인다.
// 예) "… 선험적(a priori)인 기하학적 규정도 초월적(판정 보류: transzendental / transzendent) 표상이 …"
export function resultToText(result) {
  const 문장 = result.문장 ?? ''
  const items = [...(result.개념어목록 ?? [])].sort((a, b) => (a.위치?.시작 ?? 0) - (b.위치?.시작 ?? 0))
  let out = ''
  let cursor = 0
  for (const it of items) {
    const 끝 = it.위치?.끝
    // 위치가 없거나, 겹치거나, 범위를 벗어나면 건너뜀 (하이라이트와 같은 안전장치)
    if (typeof 끝 !== 'number' || it.위치.시작 < cursor || 끝 > 문장.length) continue
    out += 문장.slice(cursor, 끝) + `(${it.판정보류 ? `판정 보류: ${(it.후보원어 ?? []).join(' / ')}` : it.판정원어})`
    cursor = 끝
  }
  return out + 문장.slice(cursor)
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

export function copyWithTextarea(text) {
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
