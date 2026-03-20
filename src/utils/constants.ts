export const APP_NAME = '팀매니저';
export const APP_VERSION = '1.0.0';

export const DEFAULT_OBSERVATION_CATEGORIES = [
  { name: '업무성과', description: '업무 목표 달성도 및 성과', sortOrder: 1 },
  { name: '태도', description: '근무 태도 및 자세', sortOrder: 2 },
  { name: '협업', description: '팀 내 협업 및 소통', sortOrder: 3 },
  { name: '성장가능성', description: '역량 개발 및 성장 잠재력', sortOrder: 4 },
  { name: '메모', description: '기타 관찰 메모', sortOrder: 5 },
];

export const DEFAULT_COACHING_TEMPLATES = [
  {
    title: '성과 개선 코칭',
    category: '성과개선',
    content: `## 성과 개선 코칭 가이드

### 1. 현재 상황 파악
- 현재 업무 성과 수준:
- 목표 대비 달성도:

### 2. 원인 분석
- 성과 저하 요인:
- 외부 요인:
- 내부 요인:

### 3. 개선 계획
- 단기 목표 (1개월):
- 중기 목표 (3개월):
- 필요 지원:

### 4. 후속 관리
- 점검 주기:
- 피드백 방법:`,
  },
  {
    title: '역량 개발 코칭',
    category: '역량개발',
    content: `## 역량 개발 코칭 가이드

### 1. 현재 역량 수준
- 핵심 강점:
- 개선 필요 역량:

### 2. 개발 목표
- 목표 역량:
- 기대 수준:
- 달성 기한:

### 3. 개발 방법
- 교육/학습:
- 실무 경험:
- 멘토링:

### 4. 성과 측정
- 측정 지표:
- 점검 주기:`,
  },
  {
    title: '동기부여 코칭',
    category: '동기부여',
    content: `## 동기부여 코칭 가이드

### 1. 현재 동기 수준 파악
- 업무 만족도:
- 주요 관심사:
- 불만/어려움:

### 2. 동기 부여 요인 분석
- 내재적 동기:
- 외재적 동기:
- 성장 욕구:

### 3. 동기 부여 전략
- 업무 배분 조정:
- 성장 기회 제공:
- 인정과 보상:

### 4. 후속 관리
- 정기 면담 일정:
- 피드백 방법:`,
  },
  {
    title: '갈등 해결 코칭',
    category: '갈등해결',
    content: `## 갈등 해결 코칭 가이드

### 1. 갈등 상황 파악
- 갈등 당사자:
- 갈등 원인:
- 현재 상태:

### 2. 각 입장 이해
- A측 입장:
- B측 입장:
- 공통 관심사:

### 3. 해결 방안
- 단기 조치:
- 장기 방안:
- 필요 자원:

### 4. 후속 관리
- 모니터링 계획:
- 재발 방지:`,
  },
];

export const TASK_STATUS_MAP: Record<string, { label: string; color: string }> = {
  not_started: { label: '미시작', color: '#ADB5BD' },
  in_progress: { label: '진행중', color: '#FFC107' },
  completed: { label: '완료', color: '#28A745' },
  issue: { label: '이슈', color: '#DC3545' },
};

export const TASK_PRIORITY_MAP: Record<string, { label: string; color: string }> = {
  high: { label: '높음', color: '#DC3545' },
  medium: { label: '보통', color: '#FFC107' },
  low: { label: '낮음', color: '#28A745' },
};

export const SYNC_INTERVALS = [
  { label: '5분', value: 5 },
  { label: '15분', value: 15 },
  { label: '30분', value: 30 },
  { label: '1시간', value: 60 },
];

export const POSITION_OPTIONS = [
  'Associate',
  'Manager',
  'Senior Manager',
  '사원',
  '대리',
  '과장',
  '차장',
  '부장',
  '기타',
];

export const COACHING_CATEGORIES = [
  '성과개선',
  '역량개발',
  '동기부여',
  '갈등해결',
];

export const RATING_LABELS = [
  '매우부족',
  '부족',
  '보통',
  '우수',
  '매우우수',
];
