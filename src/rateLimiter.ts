export interface TokenBucketOptions {
  /** Maximum number of tokens the bucket can hold. */
  capacity: number;
  /** Tokens added back per second. */
  refillPerSecond: number;
  /** Clock in milliseconds. Injectable so tests do not depend on real time. */
  now?: () => number;
}

/**
 * Classic token bucket: each request takes tokens, tokens refill at a steady
 * rate up to `capacity`.
 */
export class TokenBucket {
  private readonly capacity: number;
  private readonly refillPerMs: number;
  private readonly now: () => number;
  private tokens: number;
  private lastRefill: number;

  constructor(options: TokenBucketOptions) {
    if (!(options.capacity > 0)) {
      throw new RangeError('capacity must be positive');
    }
    if (!(options.refillPerSecond > 0)) {
      throw new RangeError('refillPerSecond must be positive');
    }
    this.capacity = options.capacity;
    this.refillPerMs = options.refillPerSecond / 1000;
    this.now = options.now ?? Date.now;
    this.tokens = options.capacity;
    this.lastRefill = this.now();
  }

  /** Takes `count` tokens if they are available. Returns whether it did. */
  tryRemove(count = 1): boolean {
    if (!(count > 0)) {
      throw new RangeError('count must be positive');
    }
    this.refill();
    if (count > this.tokens) {
      return false;
    }
    this.tokens -= count;
    return true;
  }

  /** Whole tokens currently available. */
  available(): number {
    this.refill();
    return Math.floor(this.tokens);
  }

  private refill(): void {
    const now = this.now();
    const elapsed = Math.max(0, now - this.lastRefill);
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerMs);
    this.lastRefill = now;
  }
}
