import { useState } from 'react';

type Workstream = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  responsibilities: string[];
  output: string;
  status: string;
};

const workstreams: Workstream[] = [
  {
    id: 'operations',
    number: '01',
    title: '운영 계획 도구 프로토타입',
    subtitle: 'Operational Planning Prototype',
    summary:
      '스프레드시트 중심의 반복 업무를 관찰하고, 입력 검증·계획안 비교·협업 흐름을 하나의 프로토타입으로 구조화했습니다.',
    responsibilities: [
      '현업 인터뷰와 업무 흐름 정리',
      '스프레드시트 데이터 구조 및 품질 점검',
      '두 가지 계획 전략을 비교하는 로직 설계',
      '사용자 역할, 변경 이력, 백업을 고려한 웹 흐름 구현',
      '사용자 테스트와 피드백 기반 반복 개선',
      '운영·사용 가이드와 인수인계 자료 작성'
    ],
    output:
      'Excel 자동화에서 시작해 데스크톱 프로토타입, 협업형 웹 프로토타입, 배포 가능한 파일럿으로 발전시켰습니다.',
    status: '실제 회사 데이터와 소스코드는 비공개'
  },
  {
    id: 'sales',
    number: '02',
    title: '영업 의사결정 지원 탐색',
    subtitle: 'Sales Decision-Support Exploration',
    summary:
      '일일 실적을 목표·전망·전년 기준과 비교해 볼 수 있는 대시보드 구조와 AI 리포트 작성 절차를 제안했습니다.',
    responsibilities: [
      '핵심 지표 정의를 위한 질문 목록 작성',
      '채널·제품군·고객 단위 분석 구조 설계',
      '데이터 품질 점검 항목 표준화',
      'AI 요약이 계산 결과를 해석하도록 역할 분리',
      '합성 데이터 기반 대시보드 화면 시안 제작'
    ],
    output:
      '완성형 운영 시스템이 아닌, 데이터 정의와 의사결정 질문을 검증하기 위한 MVP 및 프롬프트 가이드로 범위를 명확히 했습니다.',
    status: '모든 화면과 수치는 포트폴리오용 합성 예시'
  },
  {
    id: 'ai-enablement',
    number: '03',
    title: '업무용 AI 도입 제안',
    subtitle: 'Practical AI Enablement',
    summary:
      '비개발 조직에서도 단계적으로 검토할 수 있도록 지식 검색과 반복 문의 지원을 중심으로 AI 도입 아이디어를 문서화했습니다.',
    responsibilities: [
      '업무 문제와 AI 적용 범위 구분',
      '개념 검증과 운영 도입 단계 분리',
      '접근 권한·개인정보·검증 절차 고려',
      '과도한 자동화보다 담당자 확인을 포함한 흐름 제안',
      '한·영 제안 문서 작성'
    ],
    output:
      '기술 가능성뿐 아니라 데이터 접근, 검증 책임, 운영 주체를 함께 고려한 단계별 제안으로 정리했습니다.',
    status: '아이디어와 방법론만 소개하며 내부 문서는 비공개'
  }
];

const timeline = [
  {
    phase: 'Discover',
    label: '문제 발견',
    text: '반복되는 스프레드시트 업무를 관찰하고, 실제 의사결정 기준과 예외 상황을 질문으로 구조화했습니다.'
  },
  {
    phase: 'Frame',
    label: '요구사항 정리',
    text: '계산 자동화만으로는 부족하다는 점을 확인하고, 협업·권한·기록·운영까지 문제 범위를 확장했습니다.'
  },
  {
    phase: 'Build',
    label: '단계적 구현',
    text: '작은 Excel MVP에서 시작해 데스크톱 도구와 웹 프로토타입으로 발전시키며 빠르게 피드백을 받았습니다.'
  },
  {
    phase: 'Validate',
    label: '검증과 개선',
    text: '합성 테스트 데이터, 기능 점검, 사용자 시연을 통해 오류 처리와 사용 흐름을 반복적으로 다듬었습니다.'
  },
  {
    phase: 'Handoff',
    label: '운영 인수인계',
    text: '배포, 데이터 분리, 백업, 사용자 가이드, 유지보수 관점을 문서화해 프로젝트를 마무리했습니다.'
  }
];

const competencies = [
  ['Problem Framing', '모호한 요청을 업무 흐름과 의사결정 질문으로 바꾸는 역량'],
  ['Data Thinking', '입력 형식, 누락값, 기준 정의, 검증 가능성을 먼저 보는 습관'],
  ['Rapid Prototyping', '작은 MVP로 시작해 사용자 피드백으로 범위를 확장하는 방식'],
  ['End-to-End Delivery', '구현뿐 아니라 테스트·배포·보안·백업·문서화까지 연결'],
  ['Communication', '비개발 사용자에게 기능과 한계를 설명하고 합의를 만드는 경험'],
  ['Responsible AI', 'AI가 계산 사실을 만들지 않도록 데이터 로직과 해석 역할을 분리']
];

const researchQuestions = [
  {
    title: 'Data quality-aware decision support',
    text: '누락·불일치가 있는 현업 데이터에서도 판단 근거와 불확실성을 함께 제시하는 방법'
  },
  {
    title: 'Human-in-the-loop AI',
    text: 'AI가 검증된 계산 결과를 설명하고, 담당자의 확인과 책임 있는 의사결정을 지원하도록 설계·평가하는 방법'
  },
  {
    title: 'Operational optimization',
    text: '실제 제약과 예외가 많은 업무에서 최적화·예측 결과를 사용 가능한 도구와 프로세스로 연결하는 방법'
  }
];

const safeguards = [
  '실제 주문·매출·고객·제품·직원 데이터 미포함',
  '회사 소유 소스코드, 데이터베이스, 스키마 미공개',
  '회의록, 내부 문서, 계정, URL, 배포 경로 미공개',
  '실제 화면은 예시 데이터와 식별 정보 블러를 확인한 자료만 제한적으로 사용',
  '성과는 측정되지 않은 수치로 과장하지 않고 수행 범위 중심으로 기술'
];

function App() {
  const [activeWorkstream, setActiveWorkstream] = useState(workstreams[0].id);
  const selected = workstreams.find((item) => item.id === activeWorkstream) ?? workstreams[0];

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="맨 위로">
          <span className="wordmark-mark">MI</span>
          <span>
            <strong>Internship Case Study</strong>
            <small>AI · Data · Operations</small>
          </span>
        </a>
        <nav aria-label="주요 메뉴">
          <a href="#work">Work</a>
          <a href="#evidence">Evidence</a>
          <a href="#process">Process</a>
          <a href="#learning">Learning</a>
          <a href="#research">Research</a>
          <a href="#safety">Disclosure</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero section-pad">
          <div className="hero-copy">
            <p className="eyebrow">CJ Foods Philippines · 2026 Summer Internship</p>
            <h1>
              현업의 모호한 문제를
              <span>사용 가능한 도구와 문서로</span>
              바꾼 경험
            </h1>
            <p className="hero-summary">
              약 4주간의 인턴십에서 업무 흐름을 관찰하고, 요구사항을 정리하고, 프로토타입을 만들고,
              실제 사용을 위한 테스트·배포·인수인계까지 경험했습니다. 이 페이지는 회사 내부 정보를
              제외하고 제가 맡은 문제 해결 과정과 배움을 기록한 공개용 포트폴리오입니다.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#work">프로젝트 보기</a>
              <a className="button secondary" href="#safety">공개 범위 확인</a>
            </div>
            <dl className="hero-facts">
              <div><dt>Period</dt><dd>2026.06.25 — 07.17</dd></div>
              <div><dt>Role</dt><dd>AI &amp; Big Data Intern</dd></div>
              <div><dt>Focus</dt><dd>Business Process Improvement</dd></div>
            </dl>
          </div>

          <div className="hero-visual" aria-label="합성 운영 대시보드 예시">
            <div className="visual-note">SYNTHETIC PORTFOLIO VISUAL</div>
            <div className="demo-window">
              <div className="demo-topline">
                <span className="demo-logo">OP</span>
                <div><strong>Planning workspace</strong><small>Illustrative interface</small></div>
                <span className="demo-status">Sample data</span>
              </div>
              <div className="demo-grid">
                <article><span>Workflow</span><strong>Draft → Review</strong><i className="bar bar-72" /></article>
                <article><span>Capacity view</span><strong>Balanced</strong><i className="bar bar-58" /></article>
                <article><span>Validation</span><strong>Checks passed</strong><i className="bar bar-86" /></article>
              </div>
              <div className="demo-panel">
                <div className="panel-head"><strong>Planning options</strong><span>Compare approaches</span></div>
                <div className="plan-row"><b>A</b><span><strong>Balanced allocation</strong><small>Distribute constraints across plans</small></span><em>Compare</em></div>
                <div className="plan-row"><b>B</b><span><strong>Fill-first allocation</strong><small>Prioritize utilization in earlier plans</small></span><em>Review</em></div>
              </div>
            </div>
          </div>
        </section>

        <section className="context-strip" aria-label="핵심 요약">
          <p><span>01</span>현업 인터뷰</p>
          <p><span>02</span>데이터 구조화</p>
          <p><span>03</span>프로토타입 개발</p>
          <p><span>04</span>배포와 운영 설계</p>
          <p><span>05</span>문서화와 인수인계</p>
        </section>

        <section className="work section-pad" id="work">
          <div className="section-heading">
            <p className="eyebrow">Selected work</p>
            <h2>세 가지 업무 흐름</h2>
            <p>하나의 제품만 만든 것이 아니라, 운영 자동화·의사결정 지원·AI 도입이라는 서로 다른 문제를 각기 다른 범위로 다뤘습니다.</p>
          </div>

          <div className="work-layout">
            <div className="work-tabs" role="tablist" aria-label="업무 흐름 선택">
              {workstreams.map((item) => (
                <button
                  className={item.id === selected.id ? 'active' : ''}
                  key={item.id}
                  onClick={() => setActiveWorkstream(item.id)}
                  role="tab"
                  aria-selected={item.id === selected.id}
                >
                  <span>{item.number}</span>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </button>
              ))}
            </div>

            <article className="work-detail" role="tabpanel">
              <div className="detail-kicker">CASE STUDY {selected.number}</div>
              <h3>{selected.title}</h3>
              <p className="detail-subtitle">{selected.subtitle}</p>
              <p className="detail-summary">{selected.summary}</p>
              <div className="detail-columns">
                <div>
                  <h4>What I did</h4>
                  <ul>{selected.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
                <div>
                  <h4>Outcome</h4>
                  <p>{selected.output}</p>
                  <div className="confidentiality-chip">{selected.status}</div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="evidence section-pad" id="evidence">
          <div className="section-heading">
            <p className="eyebrow">Prototype evidence</p>
            <h2>예시 데이터로 검증한 협업형 화면</h2>
            <p>아래 이미지는 프로토타입 검증 당시의 예시 데이터 화면입니다. 식별 가능한 값과 주소는 블러 처리했으며, 회사의 실제 운영 데이터는 포함하지 않습니다.</p>
          </div>
          <div className="evidence-grid">
            <figure>
              <div className="shot-frame"><img src="/evidence/order-sheet-blurred.png" alt="식별 정보가 블러 처리된 주문 협업 화면" /></div>
              <figcaption><strong>Shared order workflow</strong><span>여러 사용자의 주문 검토 흐름을 시각화한 프로토타입</span></figcaption>
            </figure>
            <figure>
              <div className="shot-frame"><img src="/evidence/shared-cart-blurred.png" alt="식별 정보가 블러 처리된 공유 카트 화면" /></div>
              <figcaption><strong>Planning input review</strong><span>입력 요약, 검증 메시지, 계획 단계 이동을 확인하는 화면</span></figcaption>
            </figure>
          </div>
          <p className="evidence-note">Prototype screenshots · sample data only · identifying fields intentionally blurred</p>

          <div className="credential-heading">
            <p className="eyebrow">Completion evidence</p>
            <h3>수료 및 기업실습 증빙</h3>
            <p>
              순천향대학교 발급 증명서 두 장은 촬영 각도만 보정해 발급 내용을 그대로 표시했습니다. CJ Foods Philippines
              발급본은 회사 담당자 서명·연락처·상세 주소를 가리고 비공식 사본 워터마크를 표시했습니다.
            </p>
          </div>
          <div className="credential-grid">
            <figure>
              <a className="credential-frame" href="/evidence/certificates/cjfph-completion-public.png" target="_blank" rel="noreferrer">
                <img src="/evidence/certificates/cjfph-completion-public.png" alt="개인정보와 서명이 마스킹된 CJ Foods Philippines 인턴십 수료증 공개용 사본" />
              </a>
              <figcaption><strong>CJ Foods Philippines</strong><span>현지 법인 발급 인턴십 수료 증명</span></figcaption>
            </figure>
            <figure>
              <a className="credential-frame" href="/evidence/certificates/sch-internship-completion-public.png" target="_blank" rel="noreferrer">
                <img src="/evidence/certificates/sch-internship-completion-public.png" alt="순천향대학교 기업실습 이수 증명서" />
              </a>
              <figcaption><strong>Internship Completion</strong><span>순천향대학교 기업실습 이수 증명</span></figcaption>
            </figure>
            <figure>
              <a className="credential-frame" href="/evidence/certificates/sch-program-completion-public.png" target="_blank" rel="noreferrer">
                <img src="/evidence/certificates/sch-program-completion-public.png" alt="순천향대학교 GII 대학 교류 프로그램 수료증" />
              </a>
              <figcaption><strong>GII Program Completion</strong><span>UST와 함께한 3일간의 대학 교류 프로그램 수료 증명</span></figcaption>
            </figure>
          </div>
          <p className="evidence-note">School certificates shown as issued · company contact details and signatures redacted</p>
        </section>

        <section className="process section-pad" id="process">
          <div className="section-heading light">
            <p className="eyebrow">How I worked</p>
            <h2>코드보다 먼저, 문제를 이해하는 과정</h2>
            <p>짧은 기간에 완성도를 높이기 위해 작은 검증 단위를 반복했고, 기술 선택은 운영 가능성과 사용자의 피드백을 기준으로 조정했습니다.</p>
          </div>
          <div className="timeline">
            {timeline.map((item, index) => (
              <article key={item.phase}>
                <div className="timeline-index">{String(index + 1).padStart(2, '0')}</div>
                <p>{item.phase}</p>
                <h3>{item.label}</h3>
                <span>{item.text}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="learning section-pad" id="learning">
          <div className="section-heading">
            <p className="eyebrow">What changed</p>
            <h2>인턴십 전후 달라진 관점</h2>
          </div>
          <div className="learning-grid">
            <article className="before-after">
              <div><span>Before</span><h3>기능을 구현하면 프로젝트가 끝난다고 생각했습니다.</h3></div>
              <div><span>After</span><h3>실제 사용은 요구사항, 데이터 품질, 보안, 배포, 백업, 문서화가 함께 맞물려야 가능하다는 것을 배웠습니다.</h3></div>
            </article>
            <div className="competency-list">
              {competencies.map(([title, text]) => (
                <article key={title}><h3>{title}</h3><p>{text}</p></article>
              ))}
            </div>
          </div>
        </section>

        <section className="research section-pad" id="research">
          <div className="section-heading">
            <p className="eyebrow">Graduate research direction</p>
            <h2>현업 경험에서 출발한 연구 질문</h2>
            <p>
              이번 경험은 완성된 연구 결과가 아니라, 데이터와 AI가 실제 의사결정에 쓰이기 위해 무엇이 필요한지
              구체적으로 관찰한 출발점입니다.
            </p>
          </div>
          <div className="research-grid">
            {researchQuestions.map((item, index) => (
              <article key={item.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <p className="research-boundary">
            Research interest, not a research claim · 향후 대학원에서 탐구하고 싶은 문제의식을 정리한 것입니다.
          </p>
        </section>

        <section className="safety section-pad" id="safety">
          <div className="safety-card">
            <div>
              <p className="eyebrow">Public disclosure policy</p>
              <h2>업무 경험은 설명하되,<br />회사 정보는 공개하지 않습니다.</h2>
              <p>
                이 저장소는 개인 포트폴리오이며 회사의 공식 자료나 제품 저장소가 아닙니다. 공개된 내용은
                수행 역할과 일반화된 문제 해결 방법만을 담고 있습니다.
              </p>
            </div>
            <ul>{safeguards.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </section>

        <section className="closing section-pad">
          <p className="eyebrow">Next question</p>
          <h2>“무엇을 만들었나”보다<br />“왜 그렇게 설계했나”를 설명할 수 있습니다.</h2>
          <p>대학원 연구와 다음 프로젝트에서는 데이터 기반 의사결정, 운영 최적화, 책임 있는 AI 적용을 더 깊이 탐구하고 싶습니다.</p>
          <a className="button primary" href="https://github.com/minster0422">GitHub profile</a>
        </section>
      </main>

      <footer>
        <p>Personal portfolio case study · Not an official company publication</p>
        <p>© 2026 Minsung Lee</p>
      </footer>
    </div>
  );
}

export default App;
