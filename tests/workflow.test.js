import test from "node:test";

import assert from "node:assert/strict";

import {

  canTransition

} from "../server/services/workflowService.js";

test("Un technicien affecté peut prendre en charge", () => {

  assert.equal(

    canTransition({

      currentStatus: "assigned",

      nextStatus: "in_progress",

      isAdmin: false,

      isAssigned: true
    }),

    true
  );
});

test("Un utilisateur non affecté ne peut pas résoudre", () => {

  assert.equal(

    canTransition({

      currentStatus: "in_progress",

      nextStatus: "resolved",

      isAdmin: false,

      isAssigned: false

    }),

    false
  );
});

test("Impossible de passer directement à resolved", () => {

  assert.equal(

    canTransition({

      currentStatus: "open",

      nextStatus: "resolved",

      isAdmin: true,

      isAssigned: false

    }),

    false
  );
});

test("Seul un admin peut clôturer un ticket", () => {

  assert.equal(

    canTransition({

      currentStatus: "resolved",

      nextStatus: "closed",

      isAdmin: false,

      isAssigned: true

    }),

    false
  );
});