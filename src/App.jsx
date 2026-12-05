import { useState } from 'react'
import Header from './components/Header.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import AnalyzePage from './pages/AnalyzePage.jsx'
import DictionaryPage from './pages/DictionaryPage.jsx'
import WordbookPage from './pages/WordbookPage.jsx'
import { useSwipe } from './lib/swipe.js'

// 탭 목록: id는 코드에서 쓰는 이름, label은 화면에 보이는 이름
const TABS = [
  { id: 'analyze', label: '문장 분석' },
  { id: 'dictionary', label: '개념어 사전' },
  { id: 'wordbook', label: '내 단어장' },
]

export default function App() {
  const [tab, setTab] = useState('dictionary') // 처음 화면 = 개념어 사전 (팀 결정)
  // "사전에서 보기"로 넘어갈 때 사전 검색창에 넣을 단어. 바뀔 때마다 사전 화면을 새로 연다.
  const [dictionaryQuery, setDictionaryQuery] = useState({ text: '', count: 0 })

  function openDictionary(text) {
    setDictionaryQuery((q) => ({ text, count: q.count + 1 }))
    setTab('dictionary')
    window.scrollTo({ top: 0 })
  }

  // 내 단어장의 분석 기록 → 문장 분석 탭에서 그 결과 다시 보기 (매번 새 객체라 같은 기록을 또 눌러도 열린다)
  const [restore, setRestore] = useState(null)
  function openResult(결과) {
    setRestore({ 결과 })
    setTab('analyze')
    window.scrollTo({ top: 0 })
  }

  // 휴대폰에서 좌우로 밀어 탭 넘기기: 손가락 오른쪽→왼쪽 = 다음 탭, 반대 = 이전 탭 (끝에서는 멈춤)
  const swipe = useSwipe((step) => {
    const next = TABS[TABS.findIndex((t) => t.id === tab) + step]
    if (next) setTab(next.id)
  })

  return (
    <div className="min-h-screen">
      <Header
        tabs={TABS}
        current={tab}
        onChange={setTab}
        onHome={() => {
          // 왼쪽 위 아이콘 = 처음 화면(개념어 사전)으로
          setTab('dictionary')
          window.scrollTo({ top: 0 })
        }}
      />
      {/* 페이지 좌우: 모바일 20px, 데스크톱 48px / 본문 최대 폭 1200px */}
      {/* 모든 탭을 띄워 두고 보이는 것만 바꾼다 → 탭을 오가도 분석 결과·검색어가 남는다 */}
      <main {...swipe} className="mx-auto max-w-[1200px] px-5 py-8 md:px-12 md:py-12">
        {TABS.map(({ id }) => (
          <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={tab !== id}>
            {/* 한 탭에서 오류가 나도 다른 탭과 머리말은 그대로 쓸 수 있게 탭마다 안전망 */}
            <ErrorBoundary>
              {id === 'analyze' && <AnalyzePage onOpenDictionary={openDictionary} restore={restore} />}
              {id === 'dictionary' && (
                <DictionaryPage key={dictionaryQuery.count} initialQuery={dictionaryQuery.text} />
              )}
              {id === 'wordbook' && <WordbookPage onOpenResult={openResult} />}
            </ErrorBoundary>
          </div>
        ))}
      </main>
    </div>
  )
}
