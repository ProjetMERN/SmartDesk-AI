import test from "node:test";

import assert from "node:assert/strict";

import {

  calculateDueDate,

  getSlaState

} from "../server/services/slaService.js";

test("Critical : délai de deux heures", () => {

  const createdAt = new Date(
    "2026-01-01T10:00:00Z"
  );

  const deadline = calculateDueDate(
    "critical",
    createdAt
  );

  assert.equal(

    deadline.toISOString(),

    "2026-01-01T12:00:00.000Z"
  );
});

test("High : délai de huit heures", () => {

  const createdAt = new Date(
    "2026-01-01T10:00:00Z"
  );

  assert.equal(

    calculateDueDate("high", createdAt)
      .toISOString(),

    "2026-01-01T18:00:00.000Z"
  );
});

test("Ticket actif en retard", () => {

  const result = getSlaState({

    status: "in_progress",

    dueDate: new Date("2026-01-01T12:00:00Z")

  }, new Date("2026-01-01T13:00:00Z"));

  assert.equal(result, "overdue");
});

test("Ticket résolu dans les délais", () => {

  const result = getSlaState({

    status: "resolved",

    dueDate: new Date("2026-01-01T12:00:00Z"),

    resolvedAt: new Date("2026-01-01T11:00:00Z")
  });

  assert.equal(result, "met");
});

test("Échéance proche", () => {

  assert.equal(

    getSlaState({

      status: "assigned",

      dueDate: new Date("2026-01-01T12:00:00Z")

    }, new Date("2026-01-01T11:30:00Z")),

    "warning"
  );
});

test("Ancien ticket sans date de résolution", () => {

  assert.equal(

    getSlaState({

      status: "resolved",

      dueDate: new Date("2026-01-01T12:00:00Z")

    }),

    "unknown"
  );
});