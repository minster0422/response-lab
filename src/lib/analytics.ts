import { mockRecords } from '../data/mockRecords';
import type { ChartDatum, Insight, ScoreKey, SessionDraft, SessionRecord } from '../types';

export const STORAGE_KEY = 'response-lab-records';

export const SESSION_TYPE_OPTIONS = [
  '튜토리얼 탐색',
  '대화형 스토리',
  '교육형 게임',
  '제품 시뮬레이션',
  '모바일 프로토타입',
  'AR 안내형 콘텐츠'
];

export const createEmptyDraft = (): SessionDraft => ({
  participantId: '',
  sessionType: SESSION_TYPE_OPTIONS[0],
  engagementScore: 3,
  repeatCount: 1,
  immersionScore: 3,
  assistanceNeeded: false,
  difficultyPoint: '',
  notes: '',
  timestamp: getLocalDateTime()
});

const cloneRecords = (records: SessionRecord[]) => records.map((record) => ({ ...record }));

// localStorage가 비어 있을 때만 샘플 데이터를 한 번 심어 줍니다.
export const loadRecords = (): SessionRecord[] => {
  if (typeof window === 'undefined') {
    return cloneRecords(mockRecords);
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mockRecords));
    return cloneRecords(mockRecords);
  }

  try {
    const parsed = JSON.parse(raw) as SessionRecord[];

    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (error) {
    console.error('저장된 데이터를 읽는 중 오류가 발생했습니다.', error);
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mockRecords));
  return cloneRecords(mockRecords);
};

export const createRecordId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `record-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
};

export const sortByNewest = (records: SessionRecord[]) =>
  [...records].sort((left, right) => right.timestamp.localeCompare(left.timestamp));

export const getSummary = (records: SessionRecord[]) => {
  const total = records.length;

  if (total === 0) {
    return {
      total,
      averageEngagement: 0,
      averageImmersion: 0,
      assistanceRate: 0,
      averageRepeatCount: 0
    };
  }

  const totalEngagement = records.reduce((sum, record) => sum + record.engagementScore, 0);
  const totalImmersion = records.reduce((sum, record) => sum + record.immersionScore, 0);
  const totalRepeatCount = records.reduce((sum, record) => sum + record.repeatCount, 0);
  const assistanceCount = records.filter((record) => record.assistanceNeeded).length;

  return {
    total,
    averageEngagement: totalEngagement / total,
    averageImmersion: totalImmersion / total,
    assistanceRate: (assistanceCount / total) * 100,
    averageRepeatCount: totalRepeatCount / total
  };
};

export const getScoreDistribution = (records: SessionRecord[], key: ScoreKey): ChartDatum[] => {
  const colors =
    key === 'engagementScore'
      ? ['bg-amber-300', 'bg-amber-400', 'bg-orange-400', 'bg-orange-500', 'bg-red-400']
      : ['bg-emerald-200', 'bg-emerald-300', 'bg-teal-400', 'bg-teal-500', 'bg-cyan-500'];

  return Array.from({ length: 5 }, (_, index) => {
    const score = index + 1;
    const value = records.filter((record) => record[key] === score).length;

    return {
      label: `${score}점`,
      value,
      colorClassName: colors[index]
    };
  });
};

export const getAssistanceDistribution = (records: SessionRecord[]): ChartDatum[] => [
  {
    label: '도움 필요',
    value: records.filter((record) => record.assistanceNeeded).length,
    colorClassName: 'bg-rose-400'
  },
  {
    label: '독립 진행',
    value: records.filter((record) => !record.assistanceNeeded).length,
    colorClassName: 'bg-emerald-400'
  }
];

export const buildInsights = (records: SessionRecord[]): Insight[] => {
  if (records.length === 0) {
    return [
      {
        title: '아직 분석할 기록이 없습니다',
        headline: '필터 결과가 비어 있습니다.',
        description: '검색어나 필터를 조정하거나, 새 관찰 기록을 추가하면 인사이트가 자동으로 생성됩니다.'
      }
    ];
  }

  const repeatedLowImmersion = records.filter(
    (record) => record.repeatCount >= 3 && record.immersionScore <= 2
  );
  const assistanceHeavy = records.filter((record) => record.assistanceNeeded);
  const difficultyCounts = countTopItems(
    records
      .map((record) => record.difficultyPoint.trim())
      .filter((difficultyPoint) => difficultyPoint.length > 0)
  );

  const topRepeatedTypes = countTopItems(repeatedLowImmersion.map((record) => record.sessionType))
    .slice(0, 2)
    .map((item) => item.label)
    .join(', ');

  const topAssistanceTypes = countTopItems(assistanceHeavy.map((record) => record.sessionType))
    .slice(0, 2)
    .map((item) => item.label)
    .join(', ');

  const topDifficulties = difficultyCounts
    .slice(0, 3)
    .map((item) => `${item.label} (${item.value}회)`)
    .join(', ');

  return [
    {
      title: '반복이 많지만 몰입이 낮은 세션',
      headline: `${repeatedLowImmersion.length}건이 반복 학습 구간에서 몰입 저하를 보였습니다.`,
      description:
        repeatedLowImmersion.length > 0
          ? `${topRepeatedTypes || '특정 유형 없음'}에서 이 패턴이 많이 관찰되었습니다. 반복 횟수는 높지만 다음 단계 전환이나 보상 구조가 약하면 몰입도가 빠르게 떨어집니다.`
          : '현재 필터 범위에서는 repeatCount가 높고 immersionScore가 낮은 패턴이 두드러지지 않습니다.'
    },
    {
      title: '도움이 자주 필요한 세션',
      headline: `${assistanceHeavy.length}건, 전체의 ${toPercent(
        assistanceHeavy.length,
        records.length
      )}에서 진행 지원이 필요했습니다.`,
      description:
        assistanceHeavy.length > 0
          ? `${topAssistanceTypes || '특정 유형 없음'}에서 지원 비중이 높았습니다. 초기 안내 문구나 다음 행동 힌트를 강화하면 도움 요청을 줄일 수 있습니다.`
          : '현재 필터 범위에서는 assistanceNeeded가 높은 세션이 거의 없습니다.'
    },
    {
      title: '자주 나온 난관',
      headline: topDifficulties || '반복적으로 기록된 난관이 아직 없습니다.',
      description:
        topDifficulties.length > 0
          ? '가장 자주 언급된 난관은 우선 개선 후보로 보기 좋습니다. 동일 표현이 반복될수록 UI 구조나 안내 방식의 구조적 문제일 가능성이 큽니다.'
          : 'difficultyPoint를 좀 더 구체적으로 적으면 공통 난관을 더 선명하게 요약할 수 있습니다.'
    }
  ];
};

export const formatDateTime = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
};

export const getLocalDateTime = (date = new Date()) => {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 16);
};

export const exportToCsv = (records: SessionRecord[]) => {
  const headers = [
    'participantId',
    'sessionType',
    'engagementScore',
    'repeatCount',
    'immersionScore',
    'assistanceNeeded',
    'difficultyPoint',
    'notes',
    'timestamp'
  ];

  const rows = records.map((record) =>
    [
      record.participantId,
      record.sessionType,
      record.engagementScore,
      record.repeatCount,
      record.immersionScore,
      record.assistanceNeeded,
      record.difficultyPoint,
      record.notes,
      record.timestamp
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csv = ['\uFEFF' + headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  link.href = URL.createObjectURL(blob);
  link.download = `response-lab-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};

const countTopItems = (values: string[]) =>
  Array.from(
    values.reduce((map, value) => {
      map.set(value, (map.get(value) ?? 0) + 1);
      return map;
    }, new Map<string, number>())
  )
    .map(([label, value]) => ({ label, value }))
    .sort((left, right) => right.value - left.value || left.label.localeCompare(right.label, 'ko'));

const escapeCsvCell = (value: string | number | boolean) =>
  `"${String(value).replace(/"/g, '""')}"`;

const toPercent = (value: number, total: number) => {
  if (total === 0) {
    return '0%';
  }

  return `${Math.round((value / total) * 100)}%`;
};
