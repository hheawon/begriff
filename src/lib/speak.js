// 독일어 발음 듣기: 브라우저에 들어 있는 음성 합성 기능(Web Speech API)을 쓴다.
// 서버·API 키·비용이 필요 없고, 기기에 음성이 깔려 있으면 인터넷이 끊겨도 된다.

export const speechSupported =
  typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

// 크롬은 음성 목록을 늦게 불러온다 → 앱이 켜질 때 미리 한 번 불러 둔다
if (speechSupported) window.speechSynthesis.getVoices()

function isGerman(voice) {
  return (voice.lang ?? '').toLowerCase().replace('_', '-').startsWith('de')
}

// 독일어 음성 고르기: 더 자연스러운 음성(Google · Natural · Online)을 먼저
function pickGermanVoice(voices) {
  const german = voices.filter(isGerman)
  return german.find((v) => /google|natural|online/i.test(v.name)) ?? german[0] ?? null
}

// 원어를 독일어로 읽는다.
// 돌려주는 값: 'ok' (읽기 시작) · 'no-voice' (이 기기에 독일어 음성이 없음) · 'unsupported' (브라우저가 지원 안 함)
export function speakGerman(text) {
  if (!speechSupported) return 'unsupported'
  const synth = window.speechSynthesis
  const voices = synth.getVoices()
  const voice = pickGermanVoice(voices)
  // 음성 목록을 이미 불러왔는데 독일어가 없으면, 영어 발음으로 잘못 읽지 않도록 멈춘다
  if (voices.length > 0 && !voice) return 'no-voice'

  synth.cancel() // 앞에서 읽던 것이 있으면 멈추고 새로 읽는다
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'de-DE'
  if (voice) u.voice = voice
  u.rate = 0.85 // 학습용: 조금 천천히
  synth.speak(u)
  return 'ok'
}
