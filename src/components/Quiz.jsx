import { useEffect, useRef, useState } from 'react'
import { allTerms, EDITIONS, editionLabel, josa } from '../lib/terms.js'
import { contrastsOf, countQuestions, makeQuestions, retryQuestions } from '../lib/quiz.js'
import { addQuizRecord, clearQuizRecords, removeQuizRecord, useFavorites, useQuizRecords } from '../lib/wordbook.js'
import SpeakButton from './SpeakButton.jsx'
import FavoriteButton from './FavoriteButton.jsx'

// 개념어 퀴즈 (내 단어장 탭 맨 위): 시작 → 문제 풀기 → 점수
// 정답·오답은 새 색 없이 기존 토큰 + ✓/✗ 아이콘 + 글자로 구별한다
export default function Quiz() {
  const favorites = useFavorites()
  const [scope, setScope] = useState('all') // 'favorites' · 'all'
  const [edition, setEdition] = useState(null) // 고른 역본 (null = 전체 역본)
  const [questions, setQuestions] = useState(null) // 풀고 있는 문제들 (없으면 시작 화면)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([]) // 고른 원어 (문제 순서대로)
  const [meta, setMeta] = useState(null) // 이번 판의 { 역본, 범위 } (퀴즈 기록용)
  const topRef = useRef(null)
  const savedRef = useRef(null) // 이미 기록한 판 (같은 판을 두 번 저장하지 않게)

  // 담은 개념어가 없어지면 "전체"로
  const favoriteTerms = favorites.filter((w) => allTerms.some((t) => t.원어 === w))
  const useFavoritesScope = scope === 'favorites' && favoriteTerms.length > 0

  function start(list, info) {
    setQuestions(list)
    setIndex(0)
    setAnswers([])
    setMeta(info)
  }

  const finished = questions && index >= questions.length

  // 끝까지 풀면 퀴즈 기록에 저장 (이 브라우저에만, 최근 20판)
  useEffect(() => {
    if (!finished || savedRef.current === questions) return
    savedRef.current = questions
    const 틀린문제 = questions.filter((q, i) => answers[i] !== q.원어)
    addQuizRecord({
      역본: meta?.역본 ?? null,
      범위: meta?.범위 ?? '전체 개념어',
      문제수: questions.length,
      점수: questions.length - 틀린문제.length,
      틀린문제,
    })
  }, [finished, questions, answers, meta])

  // 문제가 바뀌면 퀴즈 카드 맨 위가 보이게 (휴대폰)
  useEffect(() => {
    if (questions) topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [index, questions])

  return (
    <section ref={topRef} aria-labelledby="quiz-title" className="scroll-mt-6 rounded-2xl border border-line bg-surface p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="quiz-title" className="text-h2">개념어 퀴즈</h3>
        {questions && !finished && (
          <span className="text-label text-ink-2" aria-live="polite">
            {index + 1} / {questions.length}
          </span>
        )}
      </div>

      {!questions && (
        <Intro
          scope={useFavoritesScope ? 'favorites' : 'all'}
          favoriteCount={favoriteTerms.length}
          onScope={setScope}
          edition={edition}
          onEdition={setEdition}
          available={countQuestions(useFavoritesScope ? favoriteTerms : null, edition)}
          onStart={() =>
            start(makeQuestions(useFavoritesScope ? favoriteTerms : null, 10, edition), {
              역본: edition,
              범위: useFavoritesScope ? '담은 개념어' : '전체 개념어',
            })
          }
        />
      )}

      {!questions && (
        <QuizRecords onRetry={(r) => start(retryQuestions(r.틀린문제), { 역본: r.역본, 범위: '틀린 문제 다시 풀기' })} />
      )}

      {questions && !finished && (
        <Question
          key={index}
          question={questions[index]}
          answer={answers[index]}
          isLast={index === questions.length - 1}
          onAnswer={(원어) => setAnswers((a) => [...a, 원어])}
          onNext={() => setIndex((i) => i + 1)}
          onQuit={() => setQuestions(null)}
        />
      )}

      {finished && (
        <Result
          questions={questions}
          answers={answers}
          onRetryWrong={(wrong) => start(retryQuestions(wrong), { 역본: meta?.역본 ?? null, 범위: '틀린 문제 다시 풀기' })}
          onRestart={() => setQuestions(null)}
        />
      )}
    </section>
  )
}

// ── 시작 화면 ─────────────────────────────
function Intro({ scope, favoriteCount, onScope, edition, onEdition, available, onStart }) {
  return (
    <div>
      <p className="mt-2 text-body text-ink-2">
        역본마다 다르게 옮긴 번역어를 보고 원어를 맞혀 보세요. 헷갈리기 쉬운 번역어가 먼저 나옵니다. (최대 10문제)
      </p>
      <fieldset className="mt-4">
        <legend className="text-label text-ink">문제 범위</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <ScopeOption checked={scope === 'all'} onChange={() => onScope('all')} label="전체 개념어" />
          <ScopeOption
            checked={scope === 'favorites'}
            onChange={() => onScope('favorites')}
            disabled={favoriteCount === 0}
            label={`담은 개념어만 (${favoriteCount})`}
          />
        </div>
        {favoriteCount === 0 && (
          <p className="mt-2 text-label font-normal text-ink-3">☆로 개념어를 담으면 담은 것만 골라 풀 수 있습니다.</p>
        )}
      </fieldset>
      <fieldset className="mt-4">
        <legend className="text-label text-ink">역본</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <ScopeOption name="quiz-edition" checked={edition === null} onChange={() => onEdition(null)} label="전체 역본" />
          {EDITIONS.map((e) => (
            <ScopeOption key={e} name="quiz-edition" checked={edition === e} onChange={() => onEdition(e)} label={editionLabel(e)} />
          ))}
        </div>
      </fieldset>
      {available === 0 && (
        <p className="mt-3 text-label font-normal text-ink-2" role="status">
          고른 범위와 역본에 해당하는 번역어가 없습니다. 다른 역본이나 범위를 골라 주세요.
        </p>
      )}
      <button
        type="button"
        onClick={onStart}
        disabled={available === 0}
        className="mt-5 w-full rounded-xl bg-brand px-6 py-3 text-label text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
      >
        퀴즈 시작
      </button>
    </div>
  )
}

// ── 지난 퀴즈 기록 (시작 화면 아래) ──────────────
const RECORDS_SHOWN = 5 // 처음에 보여줄 개수 (나머지는 "모두 보기")

function QuizRecords({ onRetry }) {
  const records = useQuizRecords()
  const [showAll, setShowAll] = useState(false)
  const [confirming, setConfirming] = useState(false) // "모두 지우기"를 한 번 눌렀는가
  if (records.length === 0) return null
  const shown = showAll ? records : records.slice(0, RECORDS_SHOWN)

  return (
    <div className="mt-8 border-t border-line pt-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="text-label text-ink-2">지난 퀴즈 기록 {records.length}</h4>
        {confirming ? (
          <span className="flex items-center gap-2 text-label">
            <span className="font-normal text-ink-2">정말 모두 지울까요?</span>
            <button
              type="button"
              onClick={() => {
                clearQuizRecords()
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
        )}
      </div>
      <ul className="space-y-2">
        {shown.map((r) => (
          <li key={r.id} className="relative flex flex-col gap-2 rounded-xl border border-line bg-paper py-3 pr-12 pl-4 md:flex-row md:items-center md:justify-between">
            <span>
              <span className="block text-body text-ink">
                {r.문제수}문제 중 <strong className="font-semibold text-brand">{r.점수}개</strong> 맞힘
                {r.점수 === r.문제수 && ' — 모두 정답!'}
              </span>
              <span className="mt-1 block text-label font-normal text-ink-3">
                {formatTime(r.저장시각)} · {r.역본 ? editionLabel(r.역본) : '전체 역본'} · {r.범위}
              </span>
            </span>
            {r.틀린문제?.length > 0 && (
              <button
                type="button"
                onClick={() => onRetry(r)}
                className="self-start rounded-xl border border-brand px-4 py-2 text-label text-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:self-auto"
              >
                틀린 문제 다시 풀기 ({r.틀린문제.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => removeQuizRecord(r.id)}
              aria-label="이 기록 지우기"
              title="이 기록 지우기"
              className="absolute top-2 right-2 rounded-lg p-2 text-ink-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
            >
              <CrossIcon />
            </button>
          </li>
        ))}
      </ul>
      {records.length > RECORDS_SHOWN && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-3 rounded-lg py-1 text-label text-brand hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {showAll ? '최근 기록만 보기' : `모두 보기 (${records.length})`}
        </button>
      )}
    </div>
  )
}

function formatTime(ms) {
  return new Date(ms).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function ScopeOption({ name = 'quiz-scope', checked, onChange, disabled = false, label }) {
  return (
    <label
      className={
        'cursor-pointer rounded-xl border px-4 py-2 text-label has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ' +
        (checked ? 'border-brand bg-brand-soft text-brand' : 'border-line text-ink-2 hover:border-ink-3') +
        (disabled ? ' cursor-not-allowed opacity-50 hover:border-line' : '')
      }
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} disabled={disabled} className="sr-only" />
      {label}
    </label>
  )
}

// ── 문제 하나 ─────────────────────────────
function Question({ question, answer, isLast, onAnswer, onNext, onQuit }) {
  const answered = answer !== undefined
  const correct = answer === question.원어
  const nextRef = useRef(null)

  // 답하면 "다음 문제" 버튼으로 초점 이동 (키보드로 이어서 풀 수 있게)
  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true })
  }, [answered])

  return (
    <div className="mt-4">
      <p className="inline-block rounded-full bg-line px-3 py-1 text-label text-ink-2">
        역본 {editionLabel(question.역본)}
      </p>
      <p className="mt-3 text-h2 font-normal">
        <span className="font-read">'{question.번역어}'</span>
        {josa(question.번역어, '은', '는')} 어떤 원어의 번역어일까요?
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2" role="group" aria-label="보기">
        {question.보기.map((원어) => {
          const isAnswer = 원어 === question.원어
          const picked = 원어 === answer
          let look = 'border-line bg-surface hover:border-ink-3'
          if (answered && isAnswer) look = 'border-brand bg-brand-soft'
          else if (answered && picked) look = 'border-ink-2 bg-pend-bg'
          else if (answered) look = 'border-line bg-surface opacity-60'
          return (
            <button
              key={원어}
              type="button"
              disabled={answered}
              onClick={() => onAnswer(원어)}
              className={`flex items-center gap-2 rounded-xl border-2 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-default ${look}`}
            >
              <span lang="de" className="font-de text-h2 font-medium text-ink">{원어}</span>
              {answered && isAnswer && <Mark ok label="정답" />}
              {answered && picked && !isAnswer && <Mark label="고른 답" />}
            </button>
          )
        })}
      </div>

      {answered && <Feedback question={question} correct={correct} />}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onQuit}
          className="rounded-lg px-2 py-1 text-label text-ink-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
        >
          그만하기
        </button>
        {answered && (
          <button
            ref={nextRef}
            type="button"
            onClick={onNext}
            className="rounded-xl bg-brand px-6 py-3 text-label text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {isLast ? '결과 보기' : '다음 문제'}
          </button>
        )}
      </div>
    </div>
  )
}

// 답한 뒤: 정답 · 해설 · 원문 위치 · 다른 역본과의 대조 (모두 용어 DB 그대로)
function Feedback({ question, correct }) {
  const term = allTerms.find((t) => t.원어 === question.원어)
  const contrasts = contrastsOf(question)
  return (
    <div role="status" className="mt-5 rounded-xl border border-line bg-paper p-4 md:p-5">
      <p className="flex flex-wrap items-center gap-2 text-body font-semibold text-ink">
        {correct ? <CheckIcon /> : <CrossIcon />}
        {correct ? '정답입니다!' : '아쉬워요. 정답은'}
        <span lang="de" className="font-de text-h2 font-medium">{question.원어}</span>
        <SpeakButton text={question.원어} />
      </p>
      {term?.해설[0] && <p className="mt-3 font-read text-body text-ink">{term.해설[0]}</p>}
      {term?.원문위치.length > 0 && (
        <p className="mt-2 text-label font-normal text-ink-2">원문 위치 {term.원문위치.join(', ')}</p>
      )}
      {contrasts.length > 0 && (
        <p className="mt-3 rounded-lg bg-warn-bg px-4 py-3 text-body text-warn-text">
          주의: 같은 '{question.번역어}'{josa(question.번역어, '이', '가')}{' '}
          {contrasts.map((c, i) => (
            <span key={c.원어}>
              {i > 0 && ', '}
              {c.역본목록.map(editionLabel).join(' · ')} 역본에서는{' '}
              <span lang="de" className="font-de font-medium text-warn-accent">{c.원어}</span>
            </span>
          ))}
          입니다.
        </p>
      )}
    </div>
  )
}

// ── 점수 ─────────────────────────────────
function Result({ questions, answers, onRetryWrong, onRestart }) {
  const wrong = questions.filter((q, i) => answers[i] !== q.원어)
  const score = questions.length - wrong.length
  return (
    <div className="mt-4">
      <p className="text-h2" role="status">
        {questions.length}문제 중 <span className="text-brand">{score}개</span> 맞혔습니다
        {wrong.length === 0 && ' — 모두 정답!'}
      </p>
      {wrong.length > 0 && (
        <>
          <h4 className="mt-5 text-label text-ink">틀린 문제 — ☆로 단어장에 담아 두세요</h4>
          <ul className="mt-2 space-y-2">
            {wrong.map((q) => (
              <li key={`${q.원어}-${q.번역어}-${q.역본}`} className="flex items-center gap-2 rounded-xl border border-line bg-paper py-2 pr-4 pl-2">
                <FavoriteButton 원어={q.원어} compact />
                <span className="text-body text-ink">
                  <span className="text-ink-2">{editionLabel(q.역본)}</span> '<span className="font-read">{q.번역어}</span>' →{' '}
                  <span lang="de" className="font-de font-medium">{q.원어}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-5 flex flex-col gap-2 md:flex-row">
        {wrong.length > 0 && (
          <button
            type="button"
            onClick={() => onRetryWrong(wrong)}
            className="rounded-xl bg-brand px-6 py-3 text-label text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            틀린 문제 다시 풀기
          </button>
        )}
        <button
          type="button"
          onClick={onRestart}
          className="rounded-xl border border-brand px-6 py-3 text-label text-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          처음으로
        </button>
      </div>
    </div>
  )
}

function Mark({ ok = false, label }) {
  return (
    <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-label text-ink-2">
      {ok ? <CheckIcon /> : <CrossIcon />}
      {label}
    </span>
  )
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-brand">
      <path d="m5 12 5 5 9-10" />
    </svg>
  )
}

function CrossIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="shrink-0 text-ink-2">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}
