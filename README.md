# Response Lab

Response Lab은 인터랙티브 콘텐츠 세션에서 관찰한 사용자 반응을 기록하고, 검색하고, 요약하고, 간단한 패턴까지 읽어 주는 단일 페이지 웹 앱입니다. React + TypeScript + Vite + Tailwind로 구성되어 있고, 데이터는 브라우저 `localStorage`에 저장됩니다.

## 실행 방법

1. Node.js 20 이상을 준비합니다.
2. 프로젝트 루트에서 의존성을 설치합니다.
3. 개발 서버를 실행합니다.

```bash
npm install
npm run dev
```

브라우저에서 안내되는 로컬 주소를 열면 됩니다.

빌드 확인:

```bash
npm run build
```

## Vercel 배포 방법

이 프로젝트는 이미 [vercel.json](./vercel.json) 기준으로 Vercel 배포에 맞춰 준비되어 있습니다. 가장 쉬운 방식은 Git 저장소를 연결해서 배포하는 방법입니다.

### 1. 배포 전 로컬 빌드 확인

아래 명령으로 프로덕션 빌드가 깨끗하게 통과하는지 먼저 확인합니다.

```bash
npm run build
```

### 2. Git 저장소에 코드 올리기

1. GitHub, GitLab, Bitbucket 중 하나에 새 저장소를 만듭니다.
2. 현재 프로젝트 코드를 해당 저장소에 push 합니다.
3. `node_modules`, `dist`, 로컬 테스트용 `tools` 폴더는 `.gitignore`에 의해 제외됩니다.

### 3. Vercel에서 프로젝트 가져오기

1. [Vercel](https://vercel.com/)에 로그인합니다.
2. 대시보드에서 `Add New...` → `Project`를 누릅니다.
3. 방금 올린 Git 저장소를 선택합니다.

### 4. 배포 설정 확인

Vercel이 대부분 자동으로 잡지만, 아래 값으로 확인하면 가장 안전합니다.

- Framework Preset: `Vite`
- Root Directory: `.`
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`

이 프로젝트는 별도 환경 변수 없이 배포할 수 있습니다.

### 5. Deploy 실행

1. `Deploy` 버튼을 누릅니다.
2. 빌드가 완료되면 Vercel이 배포 URL을 제공합니다.
3. 브라우저에서 배포 URL을 열어 첫 화면, 테이블, 차트가 정상인지 확인합니다.

### 6. 이후 업데이트 배포

1. 로컬에서 수정합니다.
2. 다시 `npm run build`로 확인합니다.
3. Git 저장소에 push 합니다.
4. Vercel이 자동으로 새 배포를 진행합니다.

### 7. 자주 확인할 체크포인트

- 배포 후 첫 화면이 비어 있지 않은지
- 샘플 데이터가 처음 진입 시 정상 표시되는지
- 새 기록 추가 후 새로고침해도 `localStorage` 기반으로 데이터가 유지되는지
- `CSV 내보내기` 버튼이 정상 동작하는지
- 모바일 화면에서도 카드와 테이블이 깨지지 않는지

## 주요 기능

- 한국어 UI
- `localStorage` 기반 저장
- 24건의 시드(mock) 데이터 포함
- 기록 추가 / 수정 / 삭제
- 검색 및 필터링
- 요약 카드
- 참여도, 몰입도, 도움 여부 차트
- CSV 내보내기
- 자동 Insight 요약

## 프로젝트 구조

```text
response-lab/
├─ index.html
├─ package.json
├─ postcss.config.js
├─ tailwind.config.js
├─ tsconfig.json
├─ tsconfig.node.json
├─ vite.config.ts
├─ README.md
└─ src/
   ├─ App.tsx
   ├─ index.css
   ├─ main.tsx
   ├─ types.ts
   ├─ data/
   │  └─ mockRecords.ts
   └─ lib/
      └─ analytics.ts
```

## 각 지표의 의미

- `participantId`: 관찰 대상 참여자를 구분하기 위한 ID입니다.
- `sessionType`: 어떤 종류의 세션인지 나타냅니다. 예: 튜토리얼, 교육형 게임, 프로토타입.
- `engagementScore (1-5)`: 과제에 적극적으로 반응하고 시도하려는 정도입니다.
- `repeatCount`: 같은 구간이나 행동을 다시 시도한 횟수입니다.
- `immersionScore (1-5)`: 흐름에 몰입해 집중이 유지된 정도입니다.
- `assistanceNeeded`: 진행 중 외부 설명, 힌트, 조작 지원이 필요했는지 여부입니다.
- `difficultyPoint`: 사용자가 막히거나 헷갈렸던 지점을 짧게 남기는 필드입니다.
- `notes`: 행동 맥락, 표정 변화, 망설임, 특이사항 등을 자유롭게 적는 메모입니다.
- `timestamp`: 관찰이 발생한 시각입니다.

## Insight가 보는 패턴

- `repeatCount`가 높고 `immersionScore`가 낮은 세션
- `assistanceNeeded`가 자주 발생하는 세션
- `difficultyPoint`에 반복해서 등장하는 공통 난관

## 확장 아이디어

### 모빌리티 데이터로 확장

- 차량 HMI 테스트 세션의 화면 전환 이해도 추적
- 경로 안내, 버튼 탐색, 경고 메시지 반응 기록
- 주행 보조 기능 학습 과정의 반복 횟수 비교

### 제조 데이터로 확장

- 작업자 교육 시뮬레이션에서 공정별 난관 기록
- 장비 조작 UI에서 도움 요청 빈도 분석
- 반복 실수 구간과 표준 작업서 이해도 비교

### 헬스케어 데이터로 확장

- 디지털 치료제나 환자 교육 앱의 이해도 관찰
- 고령 사용자 대상 서비스의 도움 필요 시점 기록
- 의료 안내 콘텐츠에서 몰입도와 반복 행동 관계 분석

## 구현 메모

- 차트는 외부 라이브러리 없이 단순 막대 형태로 구현해 구조를 읽기 쉽게 유지했습니다.
- 첫 진입 시 `localStorage`에 데이터가 없으면 샘플 24건이 자동으로 심어집니다.
- 필터 결과에 맞춰 요약 카드, 차트, Insight가 함께 갱신됩니다.
