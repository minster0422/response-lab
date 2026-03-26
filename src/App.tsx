import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { mockRecords } from './data/mockRecords';
import {
  SESSION_TYPE_OPTIONS,
  STORAGE_KEY,
  buildInsights,
  createEmptyDraft,
  createRecordId,
  exportToCsv,
  formatDateTime,
  getAssistanceDistribution,
  getScoreDistribution,
  getSummary,
  loadRecords,
  sortByNewest
} from './lib/analytics';
import type { ChartDatum, SessionDraft, SessionRecord } from './types';

type AssistanceFilter = 'all' | 'needed' | 'independent';

function App() {
  const [records, setRecords] = useState<SessionRecord[]>(() => loadRecords());
  const [draft, setDraft] = useState<SessionDraft>(() => createEmptyDraft());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sessionTypeFilter, setSessionTypeFilter] = useState('전체');
  const [assistanceFilter, setAssistanceFilter] = useState<AssistanceFilter>('all');

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const availableSessionTypes = Array.from(
    new Set([...SESSION_TYPE_OPTIONS, ...records.map((record) => record.sessionType)])
  );

  const normalizedQuery = query.trim().toLowerCase();
  const filteredRecords = sortByNewest(records).filter((record) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      [record.participantId, record.sessionType, record.difficultyPoint, record.notes].some((value) =>
        value.toLowerCase().includes(normalizedQuery)
      );

    const matchesSessionType =
      sessionTypeFilter === '전체' || record.sessionType === sessionTypeFilter;

    const matchesAssistance =
      assistanceFilter === 'all' ||
      (assistanceFilter === 'needed' ? record.assistanceNeeded : !record.assistanceNeeded);

    return matchesQuery && matchesSessionType && matchesAssistance;
  });

  const summary = getSummary(filteredRecords);
  const insights = buildInsights(filteredRecords);
  const engagementChart = getScoreDistribution(filteredRecords, 'engagementScore');
  const immersionChart = getScoreDistribution(filteredRecords, 'immersionScore');
  const assistanceChart = getAssistanceDistribution(filteredRecords);

  const handleDraftChange = <Key extends keyof SessionDraft>(field: Key, value: SessionDraft[Key]) => {
    setDraft((current) => ({
      ...current,
      [field]: value
    }));
  };

  const resetForm = () => {
    setDraft(createEmptyDraft());
    setEditingId(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanParticipantId = draft.participantId.trim();
    const cleanSessionType = draft.sessionType.trim();

    if (!cleanParticipantId || !cleanSessionType || !draft.timestamp) {
      window.alert('참여자 ID, 세션 유형, 시각은 꼭 입력해 주세요.');
      return;
    }

    const nextRecord: SessionRecord = {
      id: editingId ?? createRecordId(),
      ...draft,
      participantId: cleanParticipantId,
      sessionType: cleanSessionType,
      difficultyPoint: draft.difficultyPoint.trim(),
      notes: draft.notes.trim()
    };

    setRecords((current) =>
      editingId
        ? current.map((record) => (record.id === editingId ? nextRecord : record))
        : [nextRecord, ...current]
    );

    resetForm();
  };

  const handleEdit = (record: SessionRecord) => {
    setEditingId(record.id);
    setDraft({
      participantId: record.participantId,
      sessionType: record.sessionType,
      engagementScore: record.engagementScore,
      repeatCount: record.repeatCount,
      immersionScore: record.immersionScore,
      assistanceNeeded: record.assistanceNeeded,
      difficultyPoint: record.difficultyPoint,
      notes: record.notes,
      timestamp: record.timestamp
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (recordId: string) => {
    const shouldDelete = window.confirm('이 기록을 삭제할까요?');

    if (!shouldDelete) {
      return;
    }

    setRecords((current) => current.filter((record) => record.id !== recordId));

    if (editingId === recordId) {
      resetForm();
    }
  };

  const handleRestoreMockData = () => {
    const shouldRestore = window.confirm('현재 기록을 샘플 데이터 24건으로 되돌릴까요?');

    if (!shouldRestore) {
      return;
    }

    setRecords(mockRecords.map((record) => ({ ...record })));
    resetForm();
  };

  const handleClearFilters = () => {
    setQuery('');
    setSessionTypeFilter('전체');
    setAssistanceFilter('all');
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <BackgroundGlow />

      <main className="relative mx-auto flex max-w-7xl flex-col gap-6">
        <section className="glass-panel overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex rounded-full border border-white/80 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
                Interactive Response Study Tool
              </div>
              <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                Response Lab
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                인터랙티브 콘텐츠 세션에서 나온 반응을 빠르게 기록하고, 패턴을 읽고, 다음 개선 포인트까지
                한 화면에서 정리하는 관찰 도구입니다.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <HeroMetric
                label="전체 기록"
                value={`${records.length}건`}
                description="localStorage에 자동 저장"
              />
              <HeroMetric
                label="현재 필터 결과"
                value={`${filteredRecords.length}건`}
                description="검색과 필터 조건 반영"
              />
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="평균 참여도"
            value={`${summary.averageEngagement.toFixed(1)} / 5`}
            description="세션 안에서 얼마나 적극적으로 반응했는지"
            accent="from-amber-200 via-orange-200 to-rose-200"
          />
          <SummaryCard
            title="평균 몰입도"
            value={`${summary.averageImmersion.toFixed(1)} / 5`}
            description="흐름에 빠져들어 집중이 유지된 정도"
            accent="from-emerald-200 via-teal-200 to-cyan-200"
          />
          <SummaryCard
            title="도움 요청 비율"
            value={`${summary.assistanceRate.toFixed(0)}%`}
            description="진행 중 외부 안내가 필요했던 비중"
            accent="from-rose-200 via-orange-100 to-amber-100"
          />
          <SummaryCard
            title="평균 반복 횟수"
            value={summary.averageRepeatCount.toFixed(1)}
            description="같은 구간을 다시 시도한 평균 횟수"
            accent="from-sky-200 via-cyan-100 to-emerald-100"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="glass-panel p-6 sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingId ? '기록 수정' : '새 관찰 기록 추가'}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  현장 메모처럼 빠르게 적되, 나중에 분석 가능한 형태로 남기도록 설계했습니다.
                </p>
              </div>

              {editingId ? (
                <button className="secondary-button" onClick={resetForm} type="button">
                  새 기록으로 전환
                </button>
              ) : null}
            </div>

            <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
              <label className="field-group">
                <span className="field-label">참여자 ID</span>
                <input
                  className="field-input"
                  onChange={(event) => handleDraftChange('participantId', event.target.value)}
                  placeholder="예: P-025"
                  value={draft.participantId}
                />
              </label>

              <label className="field-group">
                <span className="field-label">세션 유형</span>
                <input
                  className="field-input"
                  list="session-type-options"
                  onChange={(event) => handleDraftChange('sessionType', event.target.value)}
                  placeholder="예: 교육형 게임"
                  value={draft.sessionType}
                />
                <datalist id="session-type-options">
                  {availableSessionTypes.map((sessionType) => (
                    <option key={sessionType} value={sessionType} />
                  ))}
                </datalist>
              </label>

              <label className="field-group">
                <span className="field-label">참여도 점수 (1-5)</span>
                <select
                  className="field-input"
                  onChange={(event) => handleDraftChange('engagementScore', Number(event.target.value))}
                  value={draft.engagementScore}
                >
                  {[1, 2, 3, 4, 5].map((score) => (
                    <option key={score} value={score}>
                      {score}점
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-group">
                <span className="field-label">반복 횟수</span>
                <input
                  className="field-input"
                  min={0}
                  onChange={(event) => handleDraftChange('repeatCount', Number(event.target.value))}
                  type="number"
                  value={draft.repeatCount}
                />
              </label>

              <label className="field-group">
                <span className="field-label">몰입도 점수 (1-5)</span>
                <select
                  className="field-input"
                  onChange={(event) => handleDraftChange('immersionScore', Number(event.target.value))}
                  value={draft.immersionScore}
                >
                  {[1, 2, 3, 4, 5].map((score) => (
                    <option key={score} value={score}>
                      {score}점
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-group">
                <span className="field-label">관찰 시각</span>
                <input
                  className="field-input"
                  onChange={(event) => handleDraftChange('timestamp', event.target.value)}
                  type="datetime-local"
                  value={draft.timestamp}
                />
              </label>

              <label className="field-group md:col-span-2">
                <span className="field-label">어떤 지점이 어려웠나요?</span>
                <input
                  className="field-input"
                  onChange={(event) => handleDraftChange('difficultyPoint', event.target.value)}
                  placeholder="예: 버튼 위치 혼동"
                  value={draft.difficultyPoint}
                />
              </label>

              <label className="field-group md:col-span-2">
                <span className="field-label">메모</span>
                <textarea
                  className="field-input min-h-28 resize-y"
                  onChange={(event) => handleDraftChange('notes', event.target.value)}
                  placeholder="행동 흐름, 감정 반응, 망설였던 순간 등을 자유롭게 적어 주세요."
                  value={draft.notes}
                />
              </label>

              <label className="field-group md:col-span-2">
                <span className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                  <input
                    checked={draft.assistanceNeeded}
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    onChange={(event) => handleDraftChange('assistanceNeeded', event.target.checked)}
                    type="checkbox"
                  />
                  <span className="text-sm font-medium text-slate-700">진행 중 도움이나 추가 설명이 필요했어요</span>
                </span>
              </label>

              <div className="flex flex-wrap gap-3 pt-2 md:col-span-2">
                <button className="primary-button" type="submit">
                  {editingId ? '기록 저장하기' : '기록 추가하기'}
                </button>
                <button className="secondary-button" onClick={resetForm} type="button">
                  입력 초기화
                </button>
              </div>
            </form>
          </section>

          <div className="flex flex-col gap-6">
            <section className="glass-panel p-6 sm:p-7">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">검색과 필터</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    참여자, 세션 유형, 난관, 메모를 기준으로 빠르게 좁혀볼 수 있습니다.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button className="secondary-button" onClick={handleClearFilters} type="button">
                    필터 초기화
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => exportToCsv(filteredRecords)}
                    type="button"
                  >
                    CSV 내보내기
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <label className="field-group md:col-span-3">
                  <span className="field-label">통합 검색</span>
                  <input
                    className="field-input"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="참여자 ID, 세션 유형, 난관, 메모 검색"
                    value={query}
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">세션 유형</span>
                  <select
                    className="field-input"
                    onChange={(event) => setSessionTypeFilter(event.target.value)}
                    value={sessionTypeFilter}
                  >
                    <option value="전체">전체</option>
                    {availableSessionTypes.map((sessionType) => (
                      <option key={sessionType} value={sessionType}>
                        {sessionType}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">도움 여부</span>
                  <select
                    className="field-input"
                    onChange={(event) => setAssistanceFilter(event.target.value as AssistanceFilter)}
                    value={assistanceFilter}
                  >
                    <option value="all">전체</option>
                    <option value="needed">도움 필요만</option>
                    <option value="independent">독립 진행만</option>
                  </select>
                </label>

                <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 p-4">
                  <p className="text-sm font-semibold text-slate-700">현재 상태</p>
                  <p className="mt-2 text-2xl font-black text-slate-900">{filteredRecords.length}건</p>
                  <p className="mt-2 text-sm text-slate-500">필터에 맞는 기록만 즉시 분석 카드와 차트에 반영됩니다.</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button className="secondary-button" onClick={handleRestoreMockData} type="button">
                  샘플 데이터 복원
                </button>
              </div>
            </section>

            <section className="glass-panel p-6 sm:p-7">
              <div className="mb-5">
                <h2 className="text-2xl font-bold text-slate-900">Insight</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  현재 필터 범위 안에서 반복 패턴과 공통 난관을 자동으로 요약합니다.
                </p>
              </div>

              <div className="grid gap-4">
                {insights.map((insight) => (
                  <article
                    className="rounded-[28px] border border-white/70 bg-gradient-to-br from-white via-white to-slate-50 p-5 shadow-[0_16px_50px_rgba(15,23,42,0.08)]"
                    key={insight.title}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
                      {insight.title}
                    </p>
                    <h3 className="mt-3 text-lg font-bold text-slate-900">{insight.headline}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{insight.description}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <ChartCard
            data={engagementChart}
            description="1점에서 5점까지 참여도 분포를 보여 줍니다."
            title="참여도 분포"
          />
          <ChartCard
            data={immersionChart}
            description="세션 몰입도가 어느 구간에 몰려 있는지 빠르게 확인합니다."
            title="몰입도 분포"
          />
          <ChartCard
            data={assistanceChart}
            description="진행 중 도움 여부의 비중을 단순 막대로 비교합니다."
            title="도움 필요 비율"
          />
        </section>

        <section className="glass-panel p-6 sm:p-7">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">관찰 기록 테이블</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                기록을 수정하거나 삭제할 수 있고, 표는 항상 최신 시각 순으로 정렬됩니다.
              </p>
            </div>
            <p className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">
              전체 {records.length}건 중 {filteredRecords.length}건 표시
            </p>
          </div>

          <div className="overflow-x-auto rounded-[28px] border border-slate-200/80 bg-white/80">
            <table className="min-w-[1180px] divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/90 text-slate-600">
                <tr>
                  <TableHeader>참여자</TableHeader>
                  <TableHeader>세션 유형</TableHeader>
                  <TableHeader>참여도</TableHeader>
                  <TableHeader>반복</TableHeader>
                  <TableHeader>몰입도</TableHeader>
                  <TableHeader>도움</TableHeader>
                  <TableHeader>어려운 지점</TableHeader>
                  <TableHeader>메모</TableHeader>
                  <TableHeader>시각</TableHeader>
                  <TableHeader>작업</TableHeader>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr className="align-top transition hover:bg-slate-50/90" key={record.id}>
                      <TableCell className="font-semibold text-slate-900">{record.participantId}</TableCell>
                      <TableCell>{record.sessionType}</TableCell>
                      <TableCell>
                        <ScoreBadge tone="warm" value={record.engagementScore} />
                      </TableCell>
                      <TableCell>{record.repeatCount}회</TableCell>
                      <TableCell>
                        <ScoreBadge tone="cool" value={record.immersionScore} />
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            record.assistanceNeeded
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {record.assistanceNeeded ? '필요' : '독립'}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[180px] whitespace-normal text-slate-600">
                        {record.difficultyPoint || '기록 없음'}
                      </TableCell>
                      <TableCell className="max-w-[250px] whitespace-normal text-slate-600">
                        {record.notes || '메모 없음'}
                      </TableCell>
                      <TableCell>{formatDateTime(record.timestamp)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <button
                            className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                            onClick={() => handleEdit(record)}
                            type="button"
                          >
                            수정
                          </button>
                          <button
                            className="rounded-full bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-200"
                            onClick={() => handleDelete(record.id)}
                            type="button"
                          >
                            삭제
                          </button>
                        </div>
                      </TableCell>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-12 text-center text-slate-500" colSpan={10}>
                      현재 조건에 맞는 기록이 없습니다. 검색어나 필터를 조정해 보세요.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

type HeroMetricProps = {
  label: string;
  value: string;
  description: string;
};

function HeroMetric({ label, value, description }: HeroMetricProps) {
  return (
    <div className="rounded-[28px] border border-white/70 bg-white/75 p-5 shadow-[0_14px_45px_rgba(15,23,42,0.08)] backdrop-blur">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-black tracking-tight text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  );
}

type SummaryCardProps = {
  title: string;
  value: string;
  description: string;
  accent: string;
};

function SummaryCard({ title, value, description, accent }: SummaryCardProps) {
  return (
    <article className="glass-panel p-5">
      <div className={`mb-4 h-2 w-20 rounded-full bg-gradient-to-r ${accent}`} />
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">{value}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
    </article>
  );
}

type ChartCardProps = {
  title: string;
  description: string;
  data: ChartDatum[];
};

function ChartCard({ title, description, data }: ChartCardProps) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="glass-panel p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
      </div>

      <div className="space-y-4">
        {data.map((item) => {
          const ratio = total === 0 ? 0 : Math.round((item.value / total) * 100);

          return (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-700">{item.label}</span>
                <span className="text-slate-500">
                  {item.value}건 · {ratio}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-100">
                <div
                  className={`h-3 rounded-full ${item.colorClassName} transition-all duration-500`}
                  style={{ width: `${(item.value / maxValue) * 100 || 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

type ScoreBadgeProps = {
  value: number;
  tone: 'warm' | 'cool';
};

function ScoreBadge({ value, tone }: ScoreBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        tone === 'warm' ? 'bg-amber-100 text-amber-700' : 'bg-teal-100 text-teal-700'
      }`}
    >
      {value}점
    </span>
  );
}

function TableHeader({ children }: { children: ReactNode }) {
  return <th className="px-6 py-4 font-semibold">{children}</th>;
}

function TableCell({
  children,
  className = ''
}: {
  children: ReactNode;
  className?: string;
}) {
  return <td className={`px-6 py-4 text-slate-600 ${className}`}>{children}</td>;
}

function BackgroundGlow() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-[-140px] top-[-100px] h-80 w-80 rounded-full bg-orange-200/50 blur-3xl" />
      <div className="absolute right-[-120px] top-20 h-72 w-72 rounded-full bg-teal-200/60 blur-3xl" />
      <div className="absolute bottom-[-120px] left-1/3 h-72 w-72 rounded-full bg-cyan-200/40 blur-3xl" />
    </div>
  );
}

export default App;
