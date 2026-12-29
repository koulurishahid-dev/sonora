// Client-side polyfills and graceful fallbacks for iOS 12.5.8 Safari & legacy browsers.
// Loaded automatically by Next.js App Router before React hydration.

if (typeof window !== 'undefined') {
  // 1. globalThis
  if (typeof globalThis === 'undefined') {
    (window as any).globalThis = window;
  }

  // 2. queueMicrotask
  if (typeof globalThis.queueMicrotask !== 'function') {
    globalThis.queueMicrotask = function (cb: VoidFunction) {
      Promise.resolve().then(cb).catch(err => setTimeout(() => { throw err; }, 0));
    };
  }

  // 3. Promise.allSettled
  if (typeof Promise.allSettled !== 'function') {
    Promise.allSettled = function <T extends readonly unknown[] | []>(
      promises: T
    ): Promise<{ -readonly [P in keyof T]: PromiseSettledResult<Awaited<T[P]>> }> {
      return Promise.all(
        Array.from(promises).map(p =>
          Promise.resolve(p).then(
            value => ({ status: 'fulfilled' as const, value }),
            reason => ({ status: 'rejected' as const, reason })
          )
        )
      ) as any;
    };
  }

  // 4. Object.hasOwn
  if (typeof (Object as any).hasOwn !== 'function') {
    (Object as any).hasOwn = function (obj: object, prop: PropertyKey) {
      return Object.prototype.hasOwnProperty.call(obj, prop);
    };
  }

  // 5. Object.fromEntries
  if (typeof Object.fromEntries !== 'function') {
    Object.fromEntries = function (entries: Iterable<readonly [PropertyKey, any]>) {
      const obj: Record<PropertyKey, any> = {};
      for (const [k, v] of entries) {
        obj[k] = v;
      }
      return obj;
    };
  }

  // 6. String.prototype.replaceAll
  if (typeof String.prototype.replaceAll !== 'function') {
    String.prototype.replaceAll = function (search: string | RegExp, replacement: any): string {
      if (search instanceof RegExp) {
        if (!search.global) {
          throw new TypeError('replaceAll must be called with a global RegExp');
        }
        return this.replace(search, replacement);
      }
      return this.split(String(search)).join(String(replacement));
    };
  }

  // 7. Array.prototype.at & String.prototype.at
  if (typeof (Array.prototype as any).at !== 'function') {
    (Array.prototype as any).at = function (n: number) {
      const len = this.length;
      const idx = n >= 0 ? Math.trunc(n) : len + Math.trunc(n);
      if (idx < 0 || idx >= len) return undefined;
      return this[idx];
    };
  }
  if (typeof (Array.prototype as any).findLast !== 'function') {
    (Array.prototype as any).findLast = function (predicate: any, thisArg?: any) {
      for (let i = this.length - 1; i >= 0; i--) {
        if (predicate.call(thisArg, this[i], i, this)) return this[i];
      }
      return undefined;
    };
  }
  if (typeof (Array.prototype as any).findLastIndex !== 'function') {
    (Array.prototype as any).findLastIndex = function (predicate: any, thisArg?: any) {
      for (let i = this.length - 1; i >= 0; i--) {
        if (predicate.call(thisArg, this[i], i, this)) return i;
      }
      return -1;
    };
  }
  if (typeof (String.prototype as any).at !== 'function') {
    (String.prototype as any).at = function (n: number) {
      const len = this.length;
      const idx = n >= 0 ? Math.trunc(n) : len + Math.trunc(n);
      if (idx < 0 || idx >= len) return undefined;
      return this.charAt(idx);
    };
  }

  // 8. structuredClone fallback
  if (typeof globalThis.structuredClone !== 'function') {
    globalThis.structuredClone = function <T>(val: T): T {
      if (val === null || typeof val !== 'object') return val;
      try {
        return JSON.parse(JSON.stringify(val));
      } catch {
        return val;
      }
    };
  }

  // 9. crypto.randomUUID fallback
  if (typeof crypto !== 'undefined' && typeof (crypto as any).randomUUID !== 'function') {
    (crypto as any).randomUUID = function (): string {
      const bytes = new Uint8Array(16);
      if (typeof crypto.getRandomValues === 'function') {
        crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
      }
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    };
  }

  // 10. ResizeObserver fallback (Safari 12 lacks ResizeObserver)
  if (typeof (window as any).ResizeObserver === 'undefined') {
    (window as any).ResizeObserver = class ResizeObserver {
      private cb: ResizeObserverCallback;
      private targets = new Set<Element>();
      private onResize = () => {
        const entries = Array.from(this.targets).map(target => ({
          target,
          contentRect: target.getBoundingClientRect(),
          borderBoxSize: [],
          contentBoxSize: [],
          devicePixelContentBoxSize: [],
        }));
        if (entries.length > 0) {
          this.cb(entries as unknown as ResizeObserverEntry[], this as unknown as globalThis.ResizeObserver);
        }
      };
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
      }
      observe(target: Element) {
        if (this.targets.size === 0) {
          window.addEventListener('resize', this.onResize);
        }
        this.targets.add(target);
        setTimeout(this.onResize, 0);
      }
      unobserve(target: Element) {
        this.targets.delete(target);
        if (this.targets.size === 0) {
          window.removeEventListener('resize', this.onResize);
        }
      }
      disconnect() {
        this.targets.clear();
        window.removeEventListener('resize', this.onResize);
      }
    };
  }

  // 11. requestIdleCallback / cancelIdleCallback fallback (Safari 12 lacks it)
  if (typeof (window as any).requestIdleCallback !== 'function') {
    (window as any).requestIdleCallback = function (cb: IdleRequestCallback) {
      const start = Date.now();
      return window.setTimeout(() => {
        cb({
          didTimeout: false,
          timeRemaining: () => Math.max(0, 50 - (Date.now() - start)),
        });
      }, 1);
    };
    (window as any).cancelIdleCallback = function (id: number) {
      clearTimeout(id);
    };
  }

  // 12. Web Audio API webkitAudioContext alias for iOS 12 Safari
  if (typeof (window as any).AudioContext === 'undefined' && typeof (window as any).webkitAudioContext !== 'undefined') {
    (window as any).AudioContext = (window as any).webkitAudioContext;
  }

  // 13. MediaQueryList.addEventListener / removeEventListener fallback for iOS 12 Safari
  // (Framer Motion's <MotionConfig> calls matchMedia(...).addEventListener('change', ...),
  // which throws TypeError on Safari < 14 because only addListener/removeListener exist.)
  if (typeof window.matchMedia === 'function') {
    const testMql = window.matchMedia('(min-width: 0px)');
    if (testMql && typeof testMql.addEventListener !== 'function') {
      const mqlProto = (window as any).MediaQueryList?.prototype || Object.getPrototypeOf(testMql);
      if (mqlProto && typeof mqlProto.addEventListener !== 'function') {
        mqlProto.addEventListener = function (_type: string, listener: any) {
          if (typeof this.addListener === 'function' && typeof listener === 'function') {
            this.addListener(listener);
          }
        };
        mqlProto.removeEventListener = function (_type: string, listener: any) {
          if (typeof this.removeListener === 'function' && typeof listener === 'function') {
            this.removeListener(listener);
          }
        };
      }
    }
  }

  // 14. AbortSignal.any / AbortSignal.timeout fallback for iOS 12 Safari
  if (typeof AbortSignal !== 'undefined') {
    if (typeof (AbortSignal as any).any !== 'function') {
      (AbortSignal as any).any = function (signals: AbortSignal[]) {
        const controller = new AbortController();
        for (const sig of signals) {
          if (sig.aborted) {
            controller.abort((sig as any).reason);
            return controller.signal;
          }
          sig.addEventListener('abort', () => controller.abort((sig as any).reason), { once: true });
        }
        return controller.signal;
      };
    }
    if (typeof (AbortSignal as any).timeout !== 'function') {
      (AbortSignal as any).timeout = function (ms: number) {
        const controller = new AbortController();
        setTimeout(() => controller.abort(new Error('TimeoutError')), ms);
        return controller.signal;
      };
    }
  }
}
