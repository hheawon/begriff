import { allTerms, EDITIONS, isOverlapping } from '../lib/terms.js'
import { termStyle } from '../lib/termStyles.js'

// 역본별 대조표 (개념어 사전 탭): 줄 = 원어, 칸 = 역본
// 원어 2개 이상에 쓰이는 번역어(예: 선험적)는 경고색으로 칠해 "같은 번역어, 다른 원어"가 한눈에 보이게 한다.
// onPick(번역어): 칸을 누르면 그 번역어로 사전 검색
export default function EditionTable({ onPick }) {
  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <caption className="sr-only">역본별 번역어 대조표</caption>
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="sticky left-0 bg-surface px-4 py-3 text-label text-ink-2">원어</th>
              {EDITIONS.map((역본) => {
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
            {allTerms.map((term) => (
              <tr key={term.원어} className="border-b border-line last:border-b-0">
                <th scope="row" className="sticky left-0 bg-surface px-4 py-3">
                  <span lang="de" className={`font-de text-body font-medium whitespace-nowrap ${termStyle(term.원어).text}`}>
                    {term.원어}
                  </span>
                </th>
                {EDITIONS.map((역본) => {
                  const words = [...new Set(term.번역어목록.filter((r) => r.역본 === 역본).map((r) => r.번역어))]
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
                              onClick={() => onPick(번역어)}
                              title={`'${번역어}' 검색`}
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
        <span className="inline-block rounded bg-warn-bg px-2 py-0.5 font-semibold text-warn-text">선험적</span>
        어두운 칸 = 원어 2개 이상에 쓰이는 번역어 (겹침 주의). 칸을 누르면 그 번역어로 검색합니다.
      </p>
    </div>
  )
}
