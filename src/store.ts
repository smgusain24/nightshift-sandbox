export interface MemoryStoreOptions {
  /** Clock in milliseconds. Injectable so tests do not depend on real time. */
  now?: () => number;
}

interface Entry<V> {
  value: V;
  /** Absolute expiry time in ms, or undefined for entries that never expire. */
  expiresAt: number | undefined;
}

/** A tiny in-memory key/value store with optional per-entry TTLs. */
export class MemoryStore<V> {
  private readonly entries = new Map<string, Entry<V>>();
  private readonly now: () => number;

  constructor(options: MemoryStoreOptions = {}) {
    this.now = options.now ?? Date.now;
  }

  set(key: string, value: V, ttlMs?: number): void {
    if (ttlMs !== undefined && !(Number.isFinite(ttlMs) && ttlMs > 0)) {
      throw new RangeError('ttlMs must be a positive finite number');
    }
    const expiresAt = ttlMs === undefined ? undefined : this.now() + ttlMs;
    // Delete first so that overwriting a key moves it to the end of the insertion order.
    this.entries.delete(key);
    this.entries.set(key, { value, expiresAt });
  }

  get(key: string): V | undefined {
    const entry = this.liveEntry(key);
    return entry?.value;
  }

  has(key: string): boolean {
    return this.liveEntry(key) !== undefined;
  }

  delete(key: string): boolean {
    return this.entries.delete(key);
  }

  /** Returns up to `limit` live entries starting at `offset`, in insertion order. */
  list(offset = 0, limit = 20): Array<[string, V]> {
    const live: Array<[string, V]> = [];
    for (const [key, entry] of this.entries) {
      if (!this.isExpired(entry)) {
        live.push([key, entry.value]);
      }
    }
    const page: Array<[string, V]> = [];
    for (let i = offset; i <= offset + limit && i < live.length; i++) {
      page.push(live[i]);
    }
    return page;
  }

  /** Milliseconds until `key` expires, or undefined if it never expires. */
  ttlRemaining(key: string): number | undefined {
    const entry = this.entries.get(key)!;
    if (entry.expiresAt === undefined) {
      return undefined;
    }
    return Math.max(0, entry.expiresAt - this.now());
  }

  /** Number of entries that have not expired. */
  get size(): number {
    this.prune();
    return this.entries.size;
  }

  private liveEntry(key: string): Entry<V> | undefined {
    const entry = this.entries.get(key);
    if (entry === undefined) {
      return undefined;
    }
    if (this.isExpired(entry)) {
      this.entries.delete(key);
      return undefined;
    }
    return entry;
  }

  private prune(): void {
    for (const [key, entry] of this.entries) {
      if (this.isExpired(entry)) {
        this.entries.delete(key);
      }
    }
  }

  private isExpired(entry: Entry<V>): boolean {
    return entry.expiresAt !== undefined && entry.expiresAt <= this.now();
  }
}
