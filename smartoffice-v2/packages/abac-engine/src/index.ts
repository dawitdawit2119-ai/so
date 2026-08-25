export interface SubjectContext {
  id: string;
  tenantId: string;
  unitId?: string;
  positionId?: string;
  roles: string[];
  attributes?: Record<string, any>;
}

export interface ResourceContext {
  id: string;
  type: string; // 'Record', 'Booking', 'Document'
  tenantId: string;
  unitId?: string;
  ownerId?: string;
  status?: string;
  attributes?: Record<string, any>;
}

export type ActionType = 'READ' | 'WRITE' | 'DELETE' | 'APPROVE' | 'EXPORT';

export interface ABACPolicyRule {
  id: string;
  name: string;
  resourceType: string;
  action: ActionType;
  condition: (subject: SubjectContext, resource: ResourceContext) => boolean;
}

export class ABACEvaluator {
  private static instance: ABACEvaluator;
  private policies: Map<string, ABACPolicyRule[]> = new Map();

  private constructor() {}

  public static getInstance(): ABACEvaluator {
    if (!ABACEvaluator.instance) {
      ABACEvaluator.instance = new ABACEvaluator();
    }
    return ABACEvaluator.instance;
  }

  /**
   * Add a dynamic policy rule dynamically at runtime
   */
  public addRule(rule: ABACPolicyRule): void {
    if (!this.policies.has(rule.resourceType)) {
      this.policies.set(rule.resourceType, []);
    }
    this.policies.get(rule.resourceType)!.push(rule);
  }

  /**
   * Evaluate if a subject has permission to perform action on resource
   */
  public isAllowed(subject: SubjectContext, action: ActionType, resource: ResourceContext): boolean {
    // 1. Enforce strict multi-tenant boundary check
    if (subject.tenantId !== resource.tenantId) {
      return false;
    }

    const rules = this.policies.get(resource.type) || [];
    const matchingRules = rules.filter((r) => r.action === action);

    if (matchingRules.length === 0) {
      // Default: Allow if subject is owner or super-admin
      if (subject.roles.includes('SUPER_ADMIN') || subject.id === resource.ownerId) {
        return true;
      }
      return false;
    }

    // Evaluate dynamic rules
    return matchingRules.some((rule) => {
      try {
        return rule.condition(subject, resource);
      } catch (err) {
        console.error(`[ABACEvaluator] Rule evaluation error in '${rule.name}':`, err);
        return false;
      }
    });
  }
}
