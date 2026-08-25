import { Injectable } from "@nestjs/common";

type TCacheEntry = {
	expiresAt: number;
	value: unknown;
};

const DEFAULT_TTL_MS = Number(process.env.OKR_DASHBOARD_CACHE_TTL_MS ?? 90_000);

@Injectable()
export class OkrDashboardCacheService {
	private readonly store = new Map<string, TCacheEntry>();

	buildKey(prefix: string, parts: Record<string, unknown>): string {
		const normalized = Object.keys(parts)
			.sort()
			.reduce<Record<string, unknown>>((acc, key) => {
				const value = parts[key];
				if (value !== undefined && value !== null && value !== "") {
					acc[key] = value;
				}
				return acc;
			}, {});
		return `${prefix}:${JSON.stringify(normalized)}`;
	}

	get<T>(key: string): T | undefined {
		const entry = this.store.get(key);
		if (!entry) {
			return undefined;
		}
		if (Date.now() > entry.expiresAt) {
			this.store.delete(key);
			return undefined;
		}
		return entry.value as T;
	}

	set(key: string, value: unknown, ttlMs = DEFAULT_TTL_MS): void {
		this.store.set(key, {
			value,
			expiresAt: Date.now() + ttlMs,
		});
	}

	clear(): void {
		this.store.clear();
	}
}
