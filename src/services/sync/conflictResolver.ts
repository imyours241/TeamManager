/**
 * 동기화 충돌 해결 모듈
 *
 * Last-Write-Wins 전략을 사용하여 로컬과 원격 데이터 간의 충돌을 해결합니다.
 * 더 최근에 수정된 레코드가 우선합니다.
 */

interface SyncRecord {
  id: string;
  updatedAt: number;
  [key: string]: any;
}

/**
 * 충돌 해결 함수 (Last-Write-Wins)
 *
 * 로컬과 원격 레코드의 updatedAt 타임스탬프를 비교하여
 * 더 최근에 수정된 레코드를 반환합니다.
 *
 * @param local - 로컬 데이터베이스의 레코드
 * @param remote - 원격 서버의 레코드
 * @returns 더 최근에 수정된 레코드
 */
export function resolveConflict(
  local: SyncRecord,
  remote: SyncRecord,
): SyncRecord {
  const localTimestamp = local.updatedAt || 0;
  const remoteTimestamp = remote.updatedAt || 0;

  // 원격 레코드가 더 최신이면 원격 데이터 사용
  if (remoteTimestamp > localTimestamp) {
    return remote;
  }

  // 동일하거나 로컬이 더 최신이면 로컬 데이터 유지
  return local;
}
