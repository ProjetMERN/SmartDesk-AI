import test from "node:test";

import assert from "node:assert/strict";

const baseURL =
  process.env.TEST_API_URL ||
  "http://localhost:5000/api";

const adminToken =
  process.env.TEST_ADMIN_TOKEN;

const userToken =
  process.env.TEST_USER_TOKEN;

test("Health check API", async () => {

  const response = await fetch(
    `${baseURL}/health`
  );

  assert.equal(response.status, 200);
});

test("Dashboard sans token : 401", async () => {

  const response = await fetch(
    `${baseURL}/dashboard`
  );

  assert.equal(response.status, 401);
});

test(
  "Dashboard réservé aux admins : 403",
  { skip: !userToken },
  async () => {

    const response = await fetch(
      `${baseURL}/dashboard`,
      {
        headers: {
          Authorization: `Bearer ${userToken}`
        }
      }
    );

    assert.equal(response.status, 403);
  }
);

test(
  "Dashboard admin : structure JSON valide",
  { skip: !adminToken },
  async () => {

    const response = await fetch(

      `${baseURL}/dashboard`,

      {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      }
    );

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(
      typeof data.kpis.totalTickets,
      "number"
    );

    assert.ok(Array.isArray(data.byStatus));

    assert.ok(Array.isArray(data.byPriority));

    assert.ok(Array.isArray(data.byCategory));

    assert.ok(Array.isArray(data.recentTickets));
  }
);