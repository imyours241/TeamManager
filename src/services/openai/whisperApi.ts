import RNFS from 'react-native-fs';
import { OPENAI_API_KEY } from '@env';

const getApiKey = (): string => {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured. Set it in .env file.');
  }
  return OPENAI_API_KEY;
};

interface WhisperTranscriptionResponse {
  text: string;
  language: string;
  duration: number;
  segments?: Array<{ start: number; end: number; text: string }>;
}

export async function transcribeAudio(
  audioFilePath: string,
  language: string = 'ko',
): Promise<WhisperTranscriptionResponse> {
  const apiKey = getApiKey();

  // Determine MIME type from file extension
  const ext = audioFilePath.split('.').pop()?.toLowerCase() || 'wav';
  const mimeMap: Record<string, string> = {
    wav: 'audio/wav',
    m4a: 'audio/m4a',
    mp3: 'audio/mpeg',
    mp4: 'audio/mp4',
    flac: 'audio/flac',
    ogg: 'audio/ogg',
    webm: 'audio/webm',
  };
  const mimeType = mimeMap[ext] || 'audio/wav';
  const fileName = `recording.${ext}`;

  const formData = new FormData();
  formData.append('file', {
    uri: `file://${audioFilePath}`,
    type: mimeType,
    name: fileName,
  } as any);
  formData.append('model', 'whisper-1');
  formData.append('language', language);
  formData.append('response_format', 'verbose_json');

  const response = await fetch(
    'https://api.openai.com/v1/audio/transcriptions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
    },
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Whisper API error ${response.status}: ${errorBody}`);
  }

  const result: WhisperTranscriptionResponse = await response.json();

  // Delete temp audio file after successful transcription
  try {
    await RNFS.unlink(audioFilePath);
  } catch {
    // Ignore file deletion errors
  }

  return result;
}
