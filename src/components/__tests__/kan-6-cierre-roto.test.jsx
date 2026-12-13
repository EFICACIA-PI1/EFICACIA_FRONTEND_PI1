import { describe, it, expect } from 'vitest';

describe('kan-6 cierre: prueba rota (intencional)', () => {
  it('debe fallar para verificar que el CI bloquea', () => {
    expect(false).toBe(true);
  });
});
