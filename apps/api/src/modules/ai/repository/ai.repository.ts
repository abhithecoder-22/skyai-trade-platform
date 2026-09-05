export class AiRepository {
  // No dedicated request-log table yet (not needed for MVP) — logging to the
  // console keeps AI usage visible for now without adding a migration for it.
  async logRequest(useCase: string, input: unknown): Promise<void> {
    console.log(`[ai] ${useCase}`, input);
  }
}
