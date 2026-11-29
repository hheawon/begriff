import { toggleFavorite, useFavorites } from '../lib/wordbook.js'

// 별 버튼: 누르면 "내 단어장"에 담기 / 다시 누르면 빼기
// compact: 글자 없이 별만 (개념어 사전 목록 카드 왼쪽에 쓴다)
export default function FavoriteButton({ 원어, compact = false, className = '' }) {
  const on = useFavorites().includes(원어)
  if (compact) {
    return (
      <button
        type="button"
        onClick={() => toggleFavorite(원어)}
        aria-pressed={on}
        aria-label={on ? `${원어} 단어장에서 빼기` : `${원어} 단어장에 담기`}
        title={on ? '단어장에서 빼기' : '단어장에 담기'}
        className={
          'rounded-lg p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ' +
          (on ? '' : 'text-ink-3 hover:text-ink') +
          ' ' +
          className
        }
      >
        <StarIcon filled={on} />
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(원어)}
      aria-pressed={on}
      aria-label={on ? `${원어} 단어장에서 빼기` : `${원어} 단어장에 담기`}
      title={on ? '단어장에서 빼기' : '단어장에 담기'}
      className={
        'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-sans text-label not-italic focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ' +
        (on ? 'border-star-line bg-surface text-ink' : 'border-line bg-surface text-ink-2 hover:border-ink-3 hover:text-ink')
      }
    >
      <StarIcon filled={on} />
      {on ? '단어장에 담김' : '단어장에 담기'}
    </button>
  )
}

// 담긴 별: 금색 채움 + 진한 금색 테두리 (index.css의 star 토큰) / 빈 별: 글자색 테두리만
function StarIcon({ filled }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      strokeWidth="2"
      strokeLinejoin="round"
      className={filled ? 'fill-star stroke-star-line' : 'fill-none stroke-current'}
    >
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z" />
    </svg>
  )
}
