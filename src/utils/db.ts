export interface ChantSession {
  id?: number;
  timestamp: number;
  count: number;
  notes?: string;
}

export interface DailyCount {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface AppSettings {
  vibrationEnabled: boolean;
  vibrationIntensity: number; // 0 to 100
  soundEnabled: boolean;
  voiceFeedbackEnabled: boolean;
  voiceLanguage: string; // 'en' | 'hi'
  language: 'en' | 'hi' | 'pa' | 'sa';
  themeMode: 'auto' | 'light' | 'dark';
  customGoal: number;
  selectedBackgroundAudio: string; // 'none' | 'flute' | 'bells' | 'birds' | 'yamuna' | 'mantra'
  bgVolume: number;
}

const DEFAULT_SETTINGS: AppSettings = {
  vibrationEnabled: true,
  vibrationIntensity: 80,
  soundEnabled: true,
  voiceFeedbackEnabled: false,
  voiceLanguage: 'hi',
  language: 'en',
  themeMode: 'auto',
  customGoal: 108,
  selectedBackgroundAudio: 'none',
  bgVolume: 50,
};

class RadhaDb {
  private dbName = 'RadhaRadhaJapDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(request.result);
      };

      request.onupgradeneeded = () => {
        const db = request.result;
        
        // Store daily counts for stats and calendar heatmap
        if (!db.objectStoreNames.contains('daily_counts')) {
          db.createObjectStore('daily_counts', { keyPath: 'date' });
        }

        // Detailed session logs
        if (!db.objectStoreNames.contains('sessions')) {
          db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
        }

        // App configurations and key-value stats (streaks, totals, badges)
        if (!db.objectStoreNames.contains('key_val_store')) {
          db.createObjectStore('key_val_store');
        }
      };
    });
  }

  private async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    const db = await this.init();
    const transaction = db.transaction(storeName, mode);
    return transaction.objectStore(storeName);
  }

  // Daily Chants Operations
  async getDailyCount(dateStr: string): Promise<number> {
    const store = await this.getStore('daily_counts', 'readonly');
    return new Promise((resolve) => {
      const request = store.get(dateStr);
      request.onsuccess = () => {
        resolve(request.result ? (request.result as DailyCount).count : 0);
      };
      request.onerror = () => resolve(0);
    });
  }

  async getAllDailyCounts(): Promise<DailyCount[]> {
    const store = await this.getStore('daily_counts', 'readonly');
    return new Promise((resolve) => {
      const request = store.getAll();
      request.onsuccess = () => {
        resolve((request.result as DailyCount[]) || []);
      };
      request.onerror = () => resolve([]);
    });
  }

  async updateDailyCount(dateStr: string, delta: number): Promise<number> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('daily_counts', 'readwrite');
      const store = transaction.objectStore('daily_counts');
      const getRequest = store.get(dateStr);

      getRequest.onsuccess = () => {
        const currentCount = getRequest.result ? (getRequest.result as DailyCount).count : 0;
        const newCount = Math.max(0, currentCount + delta);
        const putRequest = store.put({ date: dateStr, count: newCount });

        putRequest.onsuccess = () => resolve(newCount);
        putRequest.onerror = () => reject(putRequest.error);
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  // Key-Value generic store (for Settings, streaks, badges, lifetime counts)
  async getValue<T>(key: string, defaultValue: T): Promise<T> {
    const store = await this.getStore('key_val_store', 'readonly');
    return new Promise((resolve) => {
      const request = store.get(key);
      request.onsuccess = () => {
        resolve(request.result !== undefined ? (request.result as T) : defaultValue);
      };
      request.onerror = () => resolve(defaultValue);
    });
  }

  async setValue<T>(key: string, value: T): Promise<void> {
    const store = await this.getStore('key_val_store', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.put(value, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Sessions History Operations
  async addSession(session: ChantSession): Promise<number> {
    const store = await this.getStore('sessions', 'readwrite');
    return new Promise((resolve, reject) => {
      const request = store.add(session);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getSessions(limit = 50): Promise<ChantSession[]> {
    const store = await this.getStore('sessions', 'readonly');
    return new Promise((resolve) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const results = (request.result as ChantSession[]) || [];
        // Sort descending by timestamp
        results.sort((a, b) => b.timestamp - a.timestamp);
        resolve(results.slice(0, limit));
      };
      request.onerror = () => resolve([]);
    });
  }

  // Settings Shorthands
  async getSettings(): Promise<AppSettings> {
    return this.getValue<AppSettings>('app_settings', DEFAULT_SETTINGS);
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    return this.setValue<AppSettings>('app_settings', settings);
  }

  // Backup and Restore
  async exportData(): Promise<string> {
    const db = await this.init();
    const data: Record<string, any> = {};

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['daily_counts', 'sessions', 'key_val_store'], 'readonly');

      transaction.onerror = () => reject(transaction.error);

      // 1. Get daily counts
      const countsRequest = transaction.objectStore('daily_counts').getAll();
      countsRequest.onsuccess = () => {
        data.daily_counts = countsRequest.result;
      };

      // 2. Get sessions
      const sessionsRequest = transaction.objectStore('sessions').getAll();
      sessionsRequest.onsuccess = () => {
        data.sessions = sessionsRequest.result;
      };

      // 3. Get all key-value entries
      const keyValStore = transaction.objectStore('key_val_store');
      const keyVals: Record<string, any> = {};
      const cursorRequest = keyValStore.openCursor();
      cursorRequest.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue | null>).result;
        if (cursor) {
          keyVals[cursor.primaryKey as string] = cursor.value;
          cursor.continue();
        } else {
          data.key_val = keyVals;
          resolve(JSON.stringify(data, null, 2));
        }
      };
    });
  }

  async importData(jsonString: string): Promise<void> {
    const db = await this.init();
    const data = JSON.parse(jsonString);

    if (!data.daily_counts || !data.sessions || !data.key_val) {
      throw new Error('Invalid backup file format');
    }

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['daily_counts', 'sessions', 'key_val_store'], 'readwrite');

      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();

      // Clear existing
      transaction.objectStore('daily_counts').clear();
      transaction.objectStore('sessions').clear();
      transaction.objectStore('key_val_store').clear();

      // Restore daily counts
      const countStore = transaction.objectStore('daily_counts');
      for (const item of data.daily_counts) {
        countStore.put(item);
      }

      // Restore sessions
      const sessionStore = transaction.objectStore('sessions');
      for (const item of data.sessions) {
        sessionStore.put(item);
      }

      // Restore key-val entries
      const keyValStore = transaction.objectStore('key_val_store');
      for (const [key, value] of Object.entries(data.key_val)) {
        keyValStore.put(value, key);
      }
    });
  }
}

export const db = new RadhaDb();
