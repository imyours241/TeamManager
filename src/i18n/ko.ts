export const ko = {
  // Common
  'common.save': '저장',
  'common.cancel': '취소',
  'common.delete': '삭제',
  'common.edit': '수정',
  'common.search': '검색',
  'common.confirm': '확인',
  'common.loading': '로딩 중...',
  'common.error': '오류가 발생했습니다',
  'common.retry': '다시 시도',
  'common.noData': '데이터가 없습니다',
  'common.close': '닫기',
  'common.add': '추가',
  'common.complete': '완료',
  'common.yes': '예',
  'common.no': '아니오',

  // Auth
  'auth.login': '로그인',
  'auth.register': '회원가입',
  'auth.googleLogin': 'Google로 로그인',
  'auth.emailLogin': '이메일로 로그인',
  'auth.email': '이메일',
  'auth.password': '비밀번호',
  'auth.passwordConfirm': '비밀번호 확인',
  'auth.name': '이름',
  'auth.logout': '로그아웃',
  'auth.noAccount': '계정이 없으신가요? 회원가입',
  'auth.hasAccount': '이미 계정이 있으신가요? 로그인',
  'auth.passwordMismatch': '비밀번호가 일치하지 않습니다',
  'auth.weakPassword': '비밀번호는 6자 이상이어야 합니다',
  'auth.invalidEmail': '올바른 이메일 형식이 아닙니다',
  'auth.loginFailed': '로그인에 실패했습니다',
  'auth.registerFailed': '회원가입에 실패했습니다',
  'auth.or': '또는',
  'auth.appTitle': '팀매니저',
  'auth.appSubtitle': '팀장의 스마트한 업무 파트너',

  // Tabs
  'tab.meeting': '회의록',
  'tab.team': '팀원관리',
  'tab.task': '업무관리',
  'tab.settings': '설정',

  // Meeting
  'meeting.title': '회의록',
  'meeting.create': '회의록 작성',
  'meeting.edit': '회의록 수정',
  'meeting.detail': '회의록 상세',
  'meeting.search': '회의록 검색',
  'meeting.empty': '아직 회의록이 없습니다',
  'meeting.emptyAction': '첫 회의록을 작성해 보세요',
  'meeting.meetingTitle': '회의 제목',
  'meeting.meetingTitlePlaceholder': '회의 제목을 입력하세요',
  'meeting.date': '날짜',
  'meeting.participants': '참석자',
  'meeting.participantsPlaceholder': '참석자 이름 (쉼표로 구분)',
  'meeting.content': '회의 내용',
  'meeting.contentPlaceholder': '회의 내용을 입력하세요...',
  'meeting.textInput': '텍스트 입력',
  'meeting.voiceInput': '음성 입력',
  'meeting.tags': '태그',
  'meeting.searchPlaceholder': '키워드로 검색...',
  'meeting.deleteConfirm': '이 회의록을 삭제하시겠습니까?',
  'meeting.deleteConfirmMessage': '삭제된 회의록은 복구할 수 없습니다.',

  // Voice Recording
  'voice.recording': '녹음 중...',
  'voice.processing': '변환 중...',
  'voice.whisperApi': 'Whisper API',
  'voice.androidStt': '기기 내장 STT',
  'voice.selectProvider': 'STT 방식 선택',
  'voice.start': '녹음 시작',
  'voice.stop': '녹음 중지',
  'voice.cancel': '취소',
  'voice.use': '사용',
  'voice.retry': '다시 녹음',
  'voice.permissionRequired': '마이크 권한이 필요합니다',

  // Team
  'team.title': '팀원관리',
  'team.addMember': '팀원 등록',
  'team.editMember': '팀원 정보 수정',
  'team.memberDetail': '팀원 상세',
  'team.empty': '등록된 팀원이 없습니다',
  'team.name': '이름',
  'team.position': '직급/직위',
  'team.role': '역할/담당업무',
  'team.department': '부서',
  'team.emailField': '이메일',
  'team.phone': '연락처',
  'team.joinDate': '입사일',
  'team.profileNote': '메모',
  'team.deleteConfirm': '이 팀원을 삭제하시겠습니까?',
  'team.positions': ['사원', '대리', '과장', '차장', '부장', '기타'],

  // Observation
  'observation.title': '관찰 기록',
  'observation.create': '관찰 기록 작성',
  'observation.empty': '관찰 기록이 없습니다',
  'observation.category': '항목',
  'observation.content': '관찰 내용',
  'observation.contentPlaceholder': '관찰 내용을 입력하세요...',
  'observation.rating': '평가',
  'observation.ratingLabels': ['매우부족', '부족', '보통', '우수', '매우우수'],
  'observation.manageCategories': '관찰 항목 관리',
  'observation.addCategory': '항목 추가',
  'observation.defaultCategories': ['업무성과', '태도', '협업', '성장가능성', '메모'],

  // Interview
  'interview.title': '면담 기록',
  'interview.create': '면담 기록 작성',
  'interview.detail': '면담 상세',
  'interview.empty': '면담 기록이 없습니다',
  'interview.interviewTitle': '면담 제목',
  'interview.keyPoints': '주요 내용',
  'interview.actionItems': '후속 조치',

  // Coaching
  'coaching.title': '코칭 가이드',
  'coaching.generate': '코칭 가이드 생성',
  'coaching.generating': 'AI가 코칭 가이드를 작성하고 있습니다...',
  'coaching.empty': '코칭 가이드가 없습니다',
  'coaching.templateBased': '템플릿 기반',
  'coaching.aiBased': 'AI 생성',
  'coaching.hybrid': '하이브리드',
  'coaching.regenerate': '다시 생성',
  'coaching.strengths': '핵심 강점',
  'coaching.developmentAreas': '개선 영역',
  'coaching.actionItems': '실행 항목',
  'coaching.manageTemplates': '코칭 템플릿 관리',
  'coaching.templateCategories': ['성과개선', '역량개발', '동기부여', '갈등해결'],

  // Task
  'task.title': '업무관리',
  'task.dashboard': '업무 현황',
  'task.create': '업무 등록',
  'task.edit': '업무 수정',
  'task.detail': '업무 상세',
  'task.list': '업무 목록',
  'task.empty': '등록된 업무가 없습니다',
  'task.taskTitle': '업무명',
  'task.description': '설명',
  'task.status': '상태',
  'task.priority': '우선순위',
  'task.startDate': '시작일',
  'task.dueDate': '마감일',
  'task.progress': '진행률',
  'task.subtasks': '하위 업무',
  'task.addSubtask': '하위 업무 추가',
  'task.editSubtask': '하위 업무 수정',
  'task.assignee': '담당자',
  'task.deleteConfirm': '이 업무를 삭제하시겠습니까?',

  // Task Status
  'taskStatus.all': '전체',
  'taskStatus.notStarted': '미시작',
  'taskStatus.inProgress': '진행중',
  'taskStatus.completed': '완료',
  'taskStatus.issue': '이슈',

  // Task Priority
  'taskPriority.high': '높음',
  'taskPriority.medium': '보통',
  'taskPriority.low': '낮음',

  // Dashboard
  'dashboard.total': '전체',
  'dashboard.inProgress': '진행중',
  'dashboard.completed': '완료',
  'dashboard.notStarted': '미시작',
  'dashboard.issue': '이슈',
  'dashboard.recentTasks': '최근 업무',
  'dashboard.upcomingDeadlines': '마감 임박',

  // Settings
  'settings.title': '설정',
  'settings.account': '계정',
  'settings.sttProvider': '음성인식',
  'settings.sync': '동기화',
  'settings.appInfo': '앱 정보',
  'settings.version': '버전',
  'settings.profile': '프로필',
  'settings.sttSettings': 'STT 설정',
  'settings.syncSettings': '동기화 설정',

  // Sync
  'sync.autoSync': '자동 동기화',
  'sync.syncInterval': '동기화 주기',
  'sync.lastSynced': '마지막 동기화',
  'sync.syncNow': '지금 동기화',
  'sync.syncing': '동기화 중...',
  'sync.syncSuccess': '동기화 완료',
  'sync.syncError': '동기화 실패',
  'sync.pendingChanges': '대기 중인 변경사항',
  'sync.intervals': ['5분', '15분', '30분', '1시간'],

  // STT Settings
  'stt.whisperDescription': '높은 정확도, 인터넷 연결 필요, API 비용 발생',
  'stt.androidDescription': '무료, 오프라인 가능 (일부 기기), 정확도 다소 낮음',
  'stt.testRecording': '테스트 녹음',

  // Date
  'date.today': '오늘',
  'date.yesterday': '어제',
  'date.daysAgo': '일 전',
} as const;

export type KoKey = keyof typeof ko;

export function t(key: KoKey): string {
  const value = ko[key];
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  return value as string;
}

export function tArray(key: KoKey): string[] {
  const value = ko[key];
  if (Array.isArray(value)) {
    return [...value] as string[];
  }
  return [value as string];
}
