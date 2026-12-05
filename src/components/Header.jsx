import Tabs from './Tabs.jsx'

// 화면 맨 위: 로고 + 앱 이름 + 부제 + 탭
// 모바일: 탭이 아래 줄 전체 폭 / 데스크톱(md): 탭이 오른쪽
export default function Header({ tabs, current, onChange, onHome }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-12">
        <div className="flex items-center gap-3">
          {/* 로고: 팀 앱 아이콘(begriff앱 아이콘.png) — 홈 화면·탭 아이콘과 같은 그림
              누르면 처음 화면(개념어 사전)으로 */}
          <button
            type="button"
            onClick={onHome}
            aria-label="처음 화면(개념어 사전)으로"
            title="처음 화면(개념어 사전)으로"
            className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <img
              src="/icons/icon-192.png"
              alt=""
              aria-hidden="true"
              width="48"
              height="48"
              className="block size-10 rounded-lg md:size-12"
            />
          </button>
          <div>
            <h1 className="text-display">베그리프</h1>
            <p className="text-label text-ink-3">칸트 개념어 대조 도우미</p>
          </div>
        </div>
        <Tabs tabs={tabs} current={current} onChange={onChange} />
      </div>
    </header>
  )
}
