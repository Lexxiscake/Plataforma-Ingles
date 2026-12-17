// Tests humo del SRS (sin BD: solo la función pura de cálculo de intervalos).
process.env.DATABASE_URL ??= "pglite://./data/test";
process.env.JWT_ACCESS_SECRET ??= "test-secret-for-unit-tests-only-0123456789";
process.env.JWT_REFRESH_SECRET ??= "test-refresh-secret-for-unit-tests-0123456789";

import { describe, it, before } from "node:test";
import assert from "node:assert/strict";

let calculateNextState: (state: any, quality: any) => any;
before(async () => {
  ({ calculateNextState } = await import("../src/services/srsService"));
});

type State = { easeFactor: number; intervalDays: number; correctCount: number; incorrectCount: number };
const fresh: State = { easeFactor: 2.5, intervalDays: 0, correctCount: 0, incorrectCount: 0 };
const DAY = 24 * 60 * 60 * 1000;

describe("SRS (FSRS-lite)", () => {
  it("un fallo vuelve en 10 minutos y castiga la estabilidad", () => {
    const next = calculateNextState(fresh, 0);
    assert.equal(next.dueInMs, 10 * 60 * 1000);
    assert.equal(next.intervalDays, 0);
    assert.ok(next.easeFactor < fresh.easeFactor);
    assert.equal(next.incorrectCount, 1);
  });

  it("la primera vez que aprueba gradúa a 1 día", () => {
    const next = calculateNextState(fresh, 4);
    assert.equal(next.intervalDays, 1);
    assert.equal(next.dueInMs, DAY);
  });

  it("fácil crece más rápido que bien", () => {
    const good = calculateNextState({ easeFactor: 6, intervalDays: 4, correctCount: 2, incorrectCount: 0 }, 4);
    const easy = calculateNextState({ easeFactor: 6, intervalDays: 4, correctCount: 2, incorrectCount: 0 }, 5);
    assert.ok(easy.intervalDays > good.intervalDays, `${easy.intervalDays} > ${good.intervalDays}`);
  });

  it("el intervalo nunca pasa de 365 días", () => {
    let s: State = fresh;
    for (let i = 0; i < 30; i++) s = calculateNextState(s, 5);
    assert.ok(s.intervalDays <= 365);
    assert.ok(s.dueInMs <= 365 * DAY);
  });

  it("difícil alarga poco (x1.2 aprox)", () => {
    const next = calculateNextState({ easeFactor: 6, intervalDays: 10, correctCount: 3, incorrectCount: 0 }, 3);
    assert.ok(next.intervalDays >= 12 && next.intervalDays <= 13, `interval=${next.intervalDays}`);
  });
});
