export type DomainEvent<
  TName extends string,
  TPayload extends Readonly<Record<string, unknown>>,
> = Readonly<{
  name: TName

  aggregateType: 'Publication'

  aggregateId: string

  occurredAt: Date

  payload: TPayload
}>
