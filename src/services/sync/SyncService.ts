import { synchronize } from '@nozbe/watermelondb/sync';
import { Database } from '@nozbe/watermelondb';
import firestore from '@react-native-firebase/firestore';
import { FIREBASE_COLLECTIONS, SYNCABLE_TABLES } from '../firebase/config';
import { resolveConflict } from './conflictResolver';

/**
 * WatermelonDB와 Firebase Firestore 간의 동기화를 수행하는 서비스
 *
 * pullChanges: Firestore에서 변경된 데이터를 가져옴 (updatedAt > lastPulledAt)
 * pushChanges: 로컬 변경사항을 Firestore에 배치 쓰기
 */
export async function syncDatabase(
  database: Database,
  userId: string,
): Promise<void> {
  await synchronize({
    database,
    pullChanges: async ({ lastPulledAt }) => {
      const changes = await pullChangesFromFirestore(userId, lastPulledAt ?? 0);
      return { changes, timestamp: Date.now() };
    },
    pushChanges: async ({ changes }) => {
      await pushChangesToFirestore(userId, changes);
    },
    // 충돌 해결: Last-Write-Wins 전략 사용
    conflictResolver: resolveConflict as any,
  });
}

/**
 * Firestore에서 변경된 데이터를 가져오는 함수
 * lastPulledAt 이후에 업데이트된 레코드만 조회
 */
async function pullChangesFromFirestore(
  userId: string,
  lastPulledAt: number | null,
): Promise<Record<string, any>> {
  const changes: Record<string, { created: any[]; updated: any[]; deleted: string[] }> = {};

  // 동기화 대상 테이블 순회
  for (const table of SYNCABLE_TABLES) {
    const collectionName =
      FIREBASE_COLLECTIONS[table as keyof typeof FIREBASE_COLLECTIONS];

    if (!collectionName) {
      continue;
    }

    // 기본 쿼리: 해당 사용자의 데이터만 조회
    let query = firestore()
      .collection(collectionName)
      .where('userId', '==', userId);

    // lastPulledAt이 있으면 그 이후 변경된 데이터만 가져옴
    if (lastPulledAt) {
      query = query.where('updatedAt', '>', lastPulledAt);
    }

    const snapshot = await query.get();

    const created: any[] = [];
    const updated: any[] = [];
    const deleted: string[] = [];

    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      const record = { ...data, id: doc.id };

      // 삭제된 레코드 처리
      if (data._isDeleted) {
        deleted.push(doc.id);
        return;
      }

      // 새로 생성된 레코드인지 업데이트된 레코드인지 판별
      if (!lastPulledAt || data.createdAt > lastPulledAt) {
        created.push(sanitizeRecord(record));
      } else {
        updated.push(sanitizeRecord(record));
      }
    });

    changes[table] = { created, updated, deleted };
  }

  return changes;
}

/**
 * 로컬 변경사항을 Firestore에 배치로 쓰는 함수
 * Firestore 배치 쓰기를 사용하여 원자적으로 처리
 */
async function pushChangesToFirestore(
  userId: string,
  changes: Record<string, any>,
): Promise<void> {
  const batch = firestore().batch();
  let operationCount = 0;

  for (const table of SYNCABLE_TABLES) {
    const collectionName =
      FIREBASE_COLLECTIONS[table as keyof typeof FIREBASE_COLLECTIONS];

    if (!collectionName || !changes[table]) {
      continue;
    }

    const { created, updated, deleted } = changes[table];

    // 생성된 레코드 처리
    for (const record of created || []) {
      const docRef = firestore().collection(collectionName).doc(record.id);
      batch.set(docRef, {
        ...record,
        userId,
        updatedAt: Date.now(),
      });
      operationCount++;

      // Firestore 배치 제한 (500개) 체크
      if (operationCount >= 499) {
        await batch.commit();
        operationCount = 0;
      }
    }

    // 업데이트된 레코드 처리
    for (const record of updated || []) {
      const docRef = firestore().collection(collectionName).doc(record.id);
      batch.update(docRef, {
        ...record,
        userId,
        updatedAt: Date.now(),
      });
      operationCount++;

      if (operationCount >= 499) {
        await batch.commit();
        operationCount = 0;
      }
    }

    // 삭제된 레코드 처리 (소프트 삭제)
    for (const id of deleted || []) {
      const docRef = firestore().collection(collectionName).doc(id);
      batch.update(docRef, {
        _isDeleted: true,
        updatedAt: Date.now(),
      });
      operationCount++;

      if (operationCount >= 499) {
        await batch.commit();
        operationCount = 0;
      }
    }
  }

  // 남은 배치 커밋
  if (operationCount > 0) {
    await batch.commit();
  }
}

/**
 * Firestore 전용 필드를 제거하여 WatermelonDB 호환 레코드로 변환
 */
function sanitizeRecord(record: Record<string, any>): Record<string, any> {
  const sanitized = { ...record };
  // Firestore 내부 필드 제거
  delete sanitized._isDeleted;
  return sanitized;
}
