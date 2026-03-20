import { CoachingInput, CoachingOutput } from '../../types/coaching';
import { OPENAI_API_KEY } from '@env';

const getApiKey = (): string => {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured. Set it in .env file.');
  }
  return OPENAI_API_KEY;
};

export async function generateCoachingGuide(
  input: CoachingInput,
): Promise<CoachingOutput> {
  const apiKey = getApiKey();

  const systemPrompt = `당신은 경험이 풍부한 팀 매니지먼트 코칭 전문가입니다.
팀원의 관찰 기록과 면담 기록을 분석하여 구체적이고 실행 가능한 코칭 가이드를 작성해 주세요.
반드시 한국어로 응답하세요.

응답 형식 (JSON):
{
  "title": "코칭 가이드 제목",
  "content": "전체 코칭 가이드 내용 (마크다운 형식)",
  "keyStrengths": ["강점1", "강점2"],
  "developmentAreas": ["개선영역1", "개선영역2"],
  "actionItems": ["실행항목1", "실행항목2"]
}`;

  const observationText = input.observations
    .map(
      (o) =>
        `[${o.date}] ${o.category}: ${o.content}${o.rating ? ` (평점: ${o.rating}/5)` : ''}`,
    )
    .join('\n');

  const interviewText = input.interviews
    .map(
      (i) =>
        `[${i.date}] ${i.title}: ${i.content}${i.keyPoints ? `\n핵심사항: ${i.keyPoints.join(', ')}` : ''}`,
    )
    .join('\n');

  const userPrompt = `팀원 정보:
- 이름: ${input.memberName}
- 직급: ${input.memberPosition}
- 역할: ${input.memberRole}

관찰 기록:
${observationText || '(관찰 기록 없음)'}

면담 기록:
${interviewText || '(면담 기록 없음)'}

${input.templateContent ? `참고 템플릿:\n${input.templateContent}` : ''}

위 데이터를 기반으로 개인 맞춤 코칭 가이드를 작성해 주세요.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`GPT API error ${response.status}: ${errorBody}`);
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content) as CoachingOutput;
}

export interface MeetingSummaryInput {
  title: string;
  content: string;
  participants: string[];
  meetingDate: string;
}

export interface MeetingSummaryOutput {
  summary: string;
  keyDecisions: string[];
  actionItems: string[];
  nextSteps: string[];
}

/**
 * GPT를 사용하여 회의 내용을 회의록 포맷으로 요약합니다.
 */
export async function generateMeetingSummary(
  input: MeetingSummaryInput,
): Promise<MeetingSummaryOutput> {
  const apiKey = getApiKey();

  const systemPrompt = `당신은 전문 회의록 작성자입니다.
회의 내용을 분석하여 체계적인 회의록 요약을 작성해 주세요.
반드시 한국어로 응답하세요.

응답 형식 (JSON):
{
  "summary": "## 회의 요약\\n\\n### 주요 논의 사항\\n- 항목1\\n- 항목2\\n\\n### 결정 사항\\n- 결정1\\n- 결정2\\n\\n### 액션 아이템\\n- [ ] 담당자: 할일\\n\\n### 다음 단계\\n- 다음에 할 것",
  "keyDecisions": ["결정사항1", "결정사항2"],
  "actionItems": ["담당자: 할일1", "담당자: 할일2"],
  "nextSteps": ["다음단계1", "다음단계2"]
}`;

  const userPrompt = `회의 정보:
- 제목: ${input.title}
- 날짜: ${input.meetingDate}
- 참석자: ${input.participants.join(', ') || '(미입력)'}

회의 내용:
${input.content}

위 회의 내용을 체계적인 회의록 포맷으로 요약해 주세요.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.5,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`GPT API error ${response.status}: ${errorBody}`);
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content) as MeetingSummaryOutput;
}
