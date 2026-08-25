import { Injectable } from "@nestjs/common";
import { AsyncLocalStorage } from "async_hooks";

@Injectable()
export class RequestContextService {
	private readonly als = new AsyncLocalStorage<Map<string, any>>();

	run(callback: () => void, initialContext: Record<string, any> = {}) {
		this.als.run(new Map(Object.entries(initialContext)), callback);
	}

	set(key: string, value: any) {
		const store = this.als.getStore();
		if (store) store.set(key, value);
	}

	get<T = any>(key: string): T | undefined {
		const store = this.als.getStore();
		return store ? store.get(key) : undefined;
	}
}
