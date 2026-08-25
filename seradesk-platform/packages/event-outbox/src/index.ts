export interface DomainEvent<T = any> {
  id: string;
  eventName: string;
  aggregateId: string;
  tenantId: string;
  payload: T;
  occurredOn: string;
  status: 'PENDING' | 'PUBLISHED' | 'FAILED';
}

export interface OutboxRepository {
  save(event: DomainEvent): Promise<void>;
  markAsPublished(eventId: string): Promise<void>;
  fetchPendingEvents(limit: number): Promise<DomainEvent[]>;
}

/**
 * InMemory fallback outbox repository for initial setup and lightweight execution
 */
export class InMemoryOutboxRepository implements OutboxRepository {
  private events: Map<string, DomainEvent> = new Map();

  async save(event: DomainEvent): Promise<void> {
    this.events.set(event.id, event);
  }

  async markAsPublished(eventId: string): Promise<void> {
    const event = this.events.get(eventId);
    if (event) {
      event.status = 'PUBLISHED';
    }
  }

  async fetchPendingEvents(limit: number): Promise<DomainEvent[]> {
    return Array.from(this.events.values())
      .filter((e) => e.status === 'PENDING')
      .slice(0, limit);
  }
}

export class TransactionalOutboxPublisher {
  private repository: OutboxRepository;

  constructor(repository?: OutboxRepository) {
    this.repository = repository || new InMemoryOutboxRepository();
  }

  /**
   * Atomically stage a domain event to the outbox table inside DB transaction
   */
  public async stageEvent<T = any>(
    eventName: string,
    aggregateId: string,
    tenantId: string,
    payload: T
  ): Promise<DomainEvent<T>> {
    const event: DomainEvent<T> = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      eventName,
      aggregateId,
      tenantId,
      payload,
      occurredOn: new Date().toISOString(),
      status: 'PENDING',
    };

    await this.repository.save(event);
    return event;
  }
}
