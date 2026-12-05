import { useEffect, useState } from 'react'
import { allTerms, isOverlapping } from '../lib/terms.js'
import { copyTable, downloadCsv, editionsFor, wordsIn } from '../lib/exportTable.js'
import { termStyle } from '../lib/termStyles.js'

// 역본별 대조표 (개념어 사전 탭): 줄 = 원어, 칸 = 역본
// 원어 2개 이상에 쓰이는 번역어(예: 선험적)는 경고색으로 칠해 "같은 번역어, 다른 원어"가 한눈에 보이게 한다.
// terms: 보여줄 개념어 (기본 = 용어 DB 전체, 내 단어장에서는 담아 둔 개념어만)
// onPick(번역어, 원어): 칸을 눌렀을 때 할 일 / pickHint: 표 아래 안내 문구
// exportName: 내려받을 CSV 파일 이름 (확장자 빼고)
export default function EditionTable({
  terms = allTerms,
  onPick,
  pickHint = '칸을 누르면 그 번역어로 검색합니다.',
  exportName = '역본별-대조표',
}) {
  // 고른 개념어에 번역어가 하나도 없는 역본 칸은 빼서 표를 좁게
  const editions = editionsFor(terms)
  return (
    <div>
      <ExportBar terms={terms} exportName={exportName} />
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <caption className="sr-only">역본별 번역어 대조표</caption>
          <thead>
            <tr className="border-b-2 border-ink">
              {/* 원어 칸: 휴대폰에서는 폭을 고정하고 긴 원어는 줄바꿈 → 번역어 칸이 화면에 보이게 (PC는 한 줄) */}
              <th scope="col" className="sticky left-0 w-36 min-w-36 bg-surface px-4 py-3 text-label text-ink-2 md:w-auto md:min-w-0">원어</th>
              {editions.map((역본) => {
                const [역자, ...rest] = 역본.split(',').map((s) => s.trim())
                return (
                  <th key={역본} scope="col" className="px-4 py-3 text-label text-ink">
                    {역자}
                    {rest.length > 0 && <span className="block font-normal text-ink-3">{rest.join(', ')}</span>}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {terms.map((term) => (
              <tr key={term.원어} className="border-b border-line last:border-b-0">
                <th scope="row" className="sticky left-0 w-36 min-w-36 bg-surface px-4 py-3 md:w-auto md:min-w-0">
                  <span lang="de" className={`font-de text-body font-medium break-words md:whitespace-nowrap ${termStyle(term.원어).text}`}>
                    {term.원어}
                  </span>
                </th>
                {editions.map((역본) => {
                  const words = wordsIn(term, 역본)
                  return (
                    <td key={역본} className="px-2 py-2">
                      <div className="flex flex-wrap gap-1">
                        {words.length === 0 && <span className="px-2 text-body text-ink-3">—</span>}
                        {words.map((번역어) => {
                          const overlap = isOverlapping(번역어)
                          return (
                            <button
                              key={번역어}
                              type="button"
                              onClick={() => onPick(번역어, term.원어)}
                              title={`${term.원어} · ${번역어}`}
                              className={
                                'rounded-lg px-2 py-1 text-left font-read text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ' +
                                (overlap
                                  ? 'bg-warn-bg font-semibold text-warn-text hover:ring-2 hover:ring-warn-accent'
                                  : 'text-ink hover:bg-brand-soft')
                              }
                            >
                              {번역어}
                            </button>
                          )
                        })}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex items-center gap-2 text-label font-normal text-ink-2">
        <span className="inline-block shrink-0 whitespace-nowrap rounded bg-warn-bg px-2 py-0.5 font-semibold text-warn-text">선험적</span>
        어두운 칸 = 원어 2개 이상에 쓰이는 번역어 (겹침 주의). {pickHint}
      </p>
    </div>
  )
}

// 표 위 오른쪽: [CSV 내려받기] [표 복사]. 누르면 2.5초 동안 결과를 글자로 알려 준다.
function ExportBar({ terms, exportName }) {
  const [status, setStatus] = useState({ csv: 'idle', copy: 'idle' }) // idle · done · fail

  useEffect(() => {
    if (status.csv === 'idle' && status.copy === 'idle') return
    const id = setTimeout(() => setStatus({ csv: 'idle', copy: 'idle' }), 2500)
    return () => clearTimeout(id)
  }, [status])

  const btn =
    'inline-flex items-center gap-2 rounded-lg py-1 text-label text-brand hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

  return (
    <div className="mb-2 flex flex-wrap justify-end gap-x-5 gap-y-1">
      <button
        type="button"
        onClick={() => setStatus({ copy: 'idle', csv: downloadCsv(terms, exportName) ? 'done' : 'fail' })}
        className={btn}
      >
        <DownloadIcon />
        <span aria-live="polite">
          {status.csv === 'done' ? '내려받았습니다' : status.csv === 'fail' ? '내려받지 못했습니다' : 'CSV 내려받기'}
        </span>
      </button>
      <button
        type="button"
        onClick={async () => {
          const ok = await copyTable(terms)
          setStatus({ csv: 'idle', copy: ok ? 'done' : 'fail' })
        }}
        className={btn}
      >
        <CopyIcon done={status.copy === 'done'} />
        <span aria-live="polite">
          {status.copy === 'done' ? '복사했습니다' : status.copy === 'fail' ? '복사하지 못했습니다' : '표 복사'}
        </span>
      </button>
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  )
}

function CopyIcon({ done }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {done ? (
        <path d="m5 12 5 5 9-10" />
      ) : (
        <>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h8" />
        </>
      )}
    </svg>
  )
}
