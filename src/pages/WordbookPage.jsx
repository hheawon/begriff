import { useState } from 'react'
import { allTerms, editionLabel, translationsOf } from '../lib/terms.js'
import { judgmentStyle, termStyle } from '../lib/termStyles.js'
import { clearHistory, removeHistory, useFavorites, useHistory } from '../lib/wordbook.js'
import ContrastCard from '../components/ContrastCard.jsx'
import Quiz from '../components/Quiz.jsx'
import EditionTable from '../components/EditionTable.jsx'

// "내 단어장" 탭: 즐겨찾기한 개념어 + 분석 기록 (이 브라우저에만 저장)
// onOpenResult(결과): 문장 분석 탭으로 가서 그 결과를 다시 보여준다
export default function WordbookPage({ onOpenResult }) {
  return (
    <section>
      <h2 className="text-h2">내 단어장</h2>
      <p className="mt-2 text-body text-ink-2">
        담아 둔 개념어와 분석한 문장이 이 기기의 이 브라우저에 저장됩니다. 다른 기기와는 공유되지 않습니다.
      </p>
      <div className="mt-6">
        <Quiz />
      </div>
      <div className="mt-10 md:grid md:grid-cols-2 md:items-start md:gap-8">
        <Favorites />
        <div className="mt-10 md:mt-0">
          <History onOpenResult={onOpenResult} />
        </div>
      </div>
    </section>
  )
}

// ── 즐겨찾기한 개념어 ─────────────────────
function Favorites() {
  const favorites = useFavorites()
  const [open, setOpen] = useState(null) // 펼친 원어
  const [view, setView] = useState('list') // 'list' = 카드 목록, 'table' = 역본별 대조표
  // DB에서 빠진 원어는 건너뛴다
  const terms = favorites.map((원어) => allTerms.find((t) => t.원어 === 원어)).filter(Boolean)

  return (
    <section aria-labelledby="fav-title">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 id="fav-title" className="text-label text-ink-2">
          담아 둔 개념어 {terms.length}
        </h3>
        {terms.length > 0 && (
          <div role="group" aria-label="보기 방식" className="flex rounded-lg border border-line bg-surface p-0.5 text-label">
            {[
              ['list', '목록'],
              ['table', '역본별 대조표'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setView(key)}
                aria-pressed={view === key}
                className={
                  'rounded-md px-3 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ' +
                  (view === key ? 'bg-brand text-white' : 'text-ink-2 hover:text-ink')
                }
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {terms.length === 0 ? (
        <Empty>
          개념어 사전이나 분석 결과의 대조 카드에서 <strong className="font-semibold text-ink">☆ 단어장에 담기</strong>를 누르면
          여기에 모입니다.
        </Empty>
      ) : view === 'table' ? (
        <EditionTable
          terms={terms}
          exportName="내-단어장-대조표"
          pickHint="칸을 누르면 그 개념어의 대조 카드를 펼칩니다."
          onPick={(_번역어, 원어) => {
            setView('list')
            setOpen(원어)
          }}
        />
      ) : (
        <ul className="space-y-3">
          {terms.map((term) => {
            const s = termStyle(term.원어)
            const expanded = open === term.원어
            return (
              <li key={term.원어}>
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : term.원어)}
                  aria-expanded={expanded}
                  aria-controls={`fav-card-${term.원어}`}
                  className={
                    'w-full rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ' +
                    (expanded ? `${s.border} ${s.soft}` : 'border-line bg-surface hover:border-ink-3')
                  }
                >
                  <span className="flex items-center gap-2">
                    <span lang="de" className={`font-de text-h2 font-medium ${s.text}`}>
                      {term.원어}
                    </span>
                    <ChevronIcon className={`ml-auto text-ink-3 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </span>
                  <span className="mt-1 block text-body text-ink-2">{translationsOf(term).join(' · ')}</span>
                </button>
                {expanded && (
                  <div id={`fav-card-${term.원어}`} className="mt-3">
                    <ContrastCard term={term} />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

// ── 분석 기록 ─────────────────────────────
function History({ onOpenResult }) {
  const history = useHistory()
  const [confirming, setConfirming] = useState(false) // "모두 지우기"를 한 번 눌렀는가

  return (
    <section aria-labelledby="history-title">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 id="history-title" className="text-label text-ink-2">
          분석 기록 {history.length}
        </h3>
        {history.length > 0 &&
          (confirming ? (
            <span className="flex items-center gap-2 text-label">
              <span className="font-normal text-ink-2">정말 모두 지울까요?</span>
              <button
                type="button"
                onClick={() => {
                  clearHistory()
                  setConfirming(false)
                }}
                className="rounded-lg bg-brand px-3 py-1 text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                지우기
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-lg px-2 py-1 text-ink-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
              >
                취소
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-lg px-2 py-1 text-label text-ink-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
            >
              모두 지우기
            </button>
          ))}
      </div>

      {history.length === 0 ? (
        <Empty>문장 분석 탭에서 문장을 분석하면 최근 30개까지 여기에 기록됩니다.</Empty>
      ) : (
        <ul className="space-y-3">
          {history.map((h) => (
            <li key={h.id} className="relative">
              <button
                type="button"
                onClick={() => onOpenResult(h.결과)}
                className="w-full rounded-2xl border border-line bg-surface p-4 pr-14 text-left transition-colors hover:border-ink-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span className="line-clamp-2 font-read text-body text-ink">{h.결과.문장}</span>
                <span className="mt-2 flex flex-wrap items-center gap-2">
                  {uniqueJudgments(h.결과.개념어목록).map((it) => (
                    <span key={it.key} className={`rounded-full px-2.5 py-0.5 ${judgmentStyle(it).chip}`}>
                      {it.판정보류 ? (
                        <span className="text-label">{it.단어} · 보류</span>
                      ) : (
                        <span lang="de" className="font-de text-body font-medium">{it.판정원어}</span>
                      )}
                    </span>
                  ))}
                </span>
                <span className="mt-2 block text-label font-normal text-ink-3">
                  {formatTime(h.저장시각)}
                  {h.결과.역본 && ` · 역본 힌트 ${editionLabel(h.결과.역본)}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => removeHistory(h.id)}
                aria-label="이 기록 지우기"
                title="이 기록 지우기"
                className="absolute top-3 right-3 rounded-lg p-2 text-ink-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
              >
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// 기록 카드에 보여줄 판정: 같은 원어는 한 번만 (보류는 단어별로)
function uniqueJudgments(items = []) {
  const seen = new Set()
  const out = []
  for (const it of items) {
    const key = it.판정보류 ? `보류:${it.단어}` : it.판정원어
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ ...it, key })
  }
  return out
}

function formatTime(ms) {
  return new Date(ms).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function Empty({ children }) {
  return <p className="rounded-xl border border-dashed border-line bg-surface p-4 text-body text-ink-2">{children}</p>
}

function ChevronIcon({ className = '' }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}
