export type HookLifecycleName = 
  | 'BEFORE_RECORD_CREATE' 
  | 'ON_RECORD_CREATED' 
  | 'BEFORE_BOOKING_CREATE' 
  | 'ON_BOOKING_APPROVED' 
  | 'ON_DOCUMENT_UPLOADED' 
  | 'ON_USER_REGISTERED';

export interface PluginHandlerContext<T = any> {
  payload: T;
  tenantId: string;
  timestamp: string;
}

export type PluginHookHandler<T = any> = (context: PluginHandlerContext<T>) => Promise<void> | void;

export interface PluginMetadata {
  id: string;
  name: string;
  version: string;
  description?: string;
}

export class PluginRegistry {
  private static instance: PluginRegistry;
  private hooks: Map<HookLifecycleName, Map<string, PluginHookHandler>> = new Map();

  private constructor() {}

  public static getInstance(): PluginRegistry {
    if (!PluginRegistry.instance) {
      PluginRegistry.instance = new PluginRegistry();
    }
    return PluginRegistry.instance;
  }

  /**
   * Register a plugin handler for a specific lifecycle hook
   */
  public registerHook(pluginId: string, hookName: HookLifecycleName, handler: PluginHookHandler): void {
    if (!this.hooks.has(hookName)) {
      this.hooks.set(hookName, new Map());
    }
    this.hooks.get(hookName)!.set(pluginId, handler);
  }

  /**
   * Execute dynamic plugin hooks safely with error bulkheading & timeout safety.
   * If a plugin throws an error or fails, the core system traps it silently and continues.
   */
  public async executeHooks<T = any>(hookName: HookLifecycleName, payload: T, tenantId: string): Promise<void> {
    const pluginHandlers = this.hooks.get(hookName);
    if (!pluginHandlers || pluginHandlers.size === 0) {
      return;
    }

    const context: PluginHandlerContext<T> = {
      payload,
      tenantId,
      timestamp: new Date().toISOString(),
    };

    const executions = Array.from(pluginHandlers.entries()).map(async ([pluginId, handler]) => {
      try {
        // Enforce 3-second execution timeout per plugin hook to avoid hanging the thread
        await Promise.race([
          Promise.resolve(handler(context)),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error(`Plugin ${pluginId} timed out after 3000ms`)), 3000)
          ),
        ]);
      } catch (err: any) {
        // Bulkhead Error isolation: Log plugin error without throwing exception to core system
        console.error(`[PluginRegistry] Trapped error in plugin '${pluginId}' on hook '${hookName}':`, err.message);
      }
    });

    await Promise.allSettled(executions);
  }
}
