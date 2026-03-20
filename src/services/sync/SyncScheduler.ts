import { Database } from '@nozbe/watermelondb';
import { syncDatabase } from './SyncService';

/**
 * 주기적 동기화를 관리하는 스케줄러
 *
 * 설정된 간격에 따라 자동으로 동기화를 실행하며,
 * 수동 동기화(syncNow)도 지원합니다.
 */
class SyncSchedulerManager {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private isSyncing = false;

  /**
   * 주기적 동기화 시작
   * @param database - WatermelonDB 데이터베이스 인스턴스
   * @param userId - 현재 사용자 ID
   * @param intervalMs - 동기화 간격 (밀리초, 기본값: 5분)
   */
  start(
    database: Database,
    userId: string,
    intervalMs: number = 5 * 60 * 1000,
  ): void {
    // 기존 스케줄러가 있으면 먼저 중지
    this.stop();

    console.log(
      `[SyncScheduler] 동기화 스케줄러 시작 (간격: ${intervalMs / 1000}초)`,
    );

    // 시작 시 즉시 한 번 동기화 실행
    this.syncNow(database, userId);

    // 주기적 동기화 설정
    this.intervalId = setInterval(() => {
      this.syncNow(database, userId);
    }, intervalMs);
  }

  /**
   * 주기적 동기화 중지
   */
  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('[SyncScheduler] 동기화 스케줄러 중지');
    }
  }

  /**
   * 즉시 동기화 실행
   * 이미 동기화 중이면 건너뜀 (중복 실행 방지)
   */
  async syncNow(database: Database, userId: string): Promise<void> {
    if (this.isSyncing) {
      console.log('[SyncScheduler] 이미 동기화 진행 중, 건너뜀');
      return;
    }

    this.isSyncing = true;

    try {
      console.log('[SyncScheduler] 동기화 시작...');
      await syncDatabase(database, userId);
      console.log('[SyncScheduler] 동기화 완료');
    } catch (error) {
      console.error('[SyncScheduler] 동기화 실패:', error);
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * 현재 동기화 진행 중인지 확인
   */
  get syncing(): boolean {
    return this.isSyncing;
  }

  /**
   * 스케줄러가 활성 상태인지 확인
   */
  get active(): boolean {
    return this.intervalId !== null;
  }
}

/** 싱글톤 인스턴스 */
export const SyncScheduler = new SyncSchedulerManager();
