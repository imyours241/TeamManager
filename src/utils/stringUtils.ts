const KOREAN_STOPWORDS = new Set([
  '은', '는', '이', '가', '을', '를', '에', '의', '와', '과',
  '도', '로', '으로', '에서', '까지', '부터', '보다',
  '그리고', '하지만', '또한', '그러나', '따라서',
  '있다', '없다', '하다', '되다', '있는', '없는',
  '것', '수', '등', '및', '위해', '대한', '통해',
  '대해', '하는', '대해서', '관련', '관한',
  '그', '저', '이', '그것', '저것',
  '합니다', '입니다', '습니다', '됩니다',
  '했다', '했습니다', '되었습니다',
  '위한', '대한', '통한',
]);

export function extractKeywords(
  text: string,
  maxKeywords: number = 5,
): string[] {
  const words = text
    .replace(/[^\w가-힣\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .filter((w) => !KOREAN_STOPWORDS.has(w))
    .filter((w) => !/^\d+$/.test(w)); // Remove pure numbers

  const freq = new Map<string, number>();
  words.forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));

  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxKeywords)
    .map(([word]) => word);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength) + '...';
}

export function getInitials(name: string): string {
  if (!name) {
    return '?';
  }
  // For Korean names, use first character
  if (/[가-힣]/.test(name)) {
    return name[0];
  }
  // For English names, use first letter of each word
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function parseCommaSeparated(text: string): string[] {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
