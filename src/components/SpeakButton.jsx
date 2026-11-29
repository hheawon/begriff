import { useEffect, useState } from 'react'
import { speakGerman, speechSupported } from '../lib/speak.js'

// 원어 옆 볼륨 버튼: 누르면 독일어 발음이 나온다.
// 브라우저가 음성 기능을 지원하지 않으면 버튼을 아예 보여주지 않는다.
export default function SpeakButton({ text }) {
  const [message, setMessage] = useState('')

  // 안내 문구는 4초 뒤 사라진다
  useEffect(() => {
    if (!message) return
    const id = setTimeout(() => setMessage(''), 4000)
    return () => clearTimeout(id)
  }, [message])

  if (!speechSupported) return null

  function play() {
    const r = speakGerman(text)
    if (r === 'no-voice') setMessage('이 기기에는 독일어 음성이 없어 발음을 들려드릴 수 없습니다.')
    else setMessage('')
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={play}
        aria-label={`${text} 독일어 발음 듣기`}
        title="독일어 발음 듣기"
        className="rounded-xl border border-line bg-surface p-2 text-ink-2 hover:border-ink-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <VolumeIcon />
      </button>
      {message && (
        <span
          role="status"
          className="absolute top-full left-0 z-10 mt-2 w-60 rounded-lg bg-ink px-3 py-2 font-sans text-label font-normal not-italic text-white"
        >
          {message}
        </span>
      )}
    </span>
  )
}

function VolumeIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  )
}
