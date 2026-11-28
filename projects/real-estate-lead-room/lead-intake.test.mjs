import assert from "node:assert/strict";
import test from "node:test";
import { applyLeadEvent, listAcceptedLeads } from "./lead-intake.mjs";

const purchase = {
  eventId: "demo-buy",
  type: " BUY ",
  name: " Клиент   Демо ",
  email: " Demo@EXAMPLE.TEST ",
  budgetRub: " 8\u202f500\u00a0000 ",
  rooms: " 2 ",
};

test("normalizes a purchase request without changing the input or receipts", () => {
  const initial = new Map();
  const event = Object.freeze({ ...purchase, eventId: " demo-buy " });
  const { receipts, result, duplicate } = applyLeadEvent(initial, event);

  assert.equal(duplicate, false);
  assert.equal(initial.size, 0);
  assert.equal(receipts.size, 1);
  assert.deepEqual(result, {
    status: "accepted",
    eventId: "demo-buy",
    queue: "sales",
    lead: {
      eventId: "demo-buy",
      type: "buy",
      name: "Клиент Демо",
      email: "Demo@example.test",
      budgetRub: 8_500_000,
      rooms: 2,
    },
  });
  assert.deepEqual(listAcceptedLeads(receipts), [result.lead]);
});

test("routes rentals and property viewings to different queues", () => {
  const rental = applyLeadEvent(new Map(), {
    ...purchase, eventId: "demo-rent", type: "rent", budgetRub: 45_000, rooms: 1,
  });
  const viewing = applyLeadEvent(rental.receipts, {
    ...purchase, eventId: "demo-viewing", type: " VIEWING ", propertyId: " demo-flat-2 ",
  });

  assert.equal(rental.result.queue, "rentals");
  assert.equal(viewing.result.queue, "viewings");
  assert.equal(viewing.result.lead.propertyId, "demo-flat-2");
  assert.equal(viewing.result.lead.budgetRub, undefined);
  assert.equal(listAcceptedLeads(viewing.receipts).length, 2);
});

test("rejects required fields and invalid numeric formats", () => {
  const { receipts, result } = applyLeadEvent(new Map(), {
    ...purchase, name: " ", email: "a@@example.test", budgetRub: "8 50", rooms: -1,
  });

  assert.deepEqual(result, {
    status: "rejected",
    eventId: "demo-buy",
    errors: ["name", "email", "budgetRub", "rooms"],
  });
  assert.deepEqual(listAcceptedLeads(receipts), []);
  const overflow = applyLeadEvent(new Map(), { ...purchase, budgetRub: "9007199254740992" });
  assert.deepEqual(overflow.result.errors, ["budgetRub"]);
});

test("rejects unknown types and viewings without a property ID", () => {
  const unknown = applyLeadEvent(new Map(), { ...purchase, type: "constructor" });
  assert.deepEqual(unknown.result.errors, ["type"]);

  const viewing = applyLeadEvent(new Map(), { ...purchase, type: "viewing" });
  assert.deepEqual(viewing.result.errors, ["propertyId"]);
});

test("returns the original receipt on replay even when the payload changes", () => {
  const first = applyLeadEvent(new Map(), purchase);
  const replay = applyLeadEvent(first.receipts, {
    ...purchase, eventId: " demo-buy ", type: "viewing", propertyId: "other-flat",
  });

  assert.equal(replay.duplicate, true);
  assert.strictEqual(replay.result, first.result);
  assert.strictEqual(replay.receipts, first.receipts);
  assert.deepEqual(listAcceptedLeads(replay.receipts), [first.result.lead]);
});

test("replays a rejection and accepts a correction with a new event ID", () => {
  const rejected = applyLeadEvent(new Map(), { ...purchase, email: "broken" });
  const replay = applyLeadEvent(rejected.receipts, purchase);
  const correction = applyLeadEvent(replay.receipts, { ...purchase, eventId: "demo-buy-corrected" });

  assert.equal(replay.duplicate, true);
  assert.strictEqual(replay.result, rejected.result);
  assert.deepEqual(listAcceptedLeads(replay.receipts), []);
  assert.equal(correction.result.status, "accepted");
  assert.equal(listAcceptedLeads(correction.receipts).length, 1);
});

test("rejects events without a valid ID without creating receipts", () => {
  const initial = new Map();
  for (const event of [null, {}, { ...purchase, eventId: "invalid id" }]) {
    const rejected = applyLeadEvent(initial, event);
    assert.deepEqual(rejected.result, { status: "rejected", eventId: null, errors: ["eventId"] });
    assert.strictEqual(rejected.receipts, initial);
    assert.equal(rejected.duplicate, false);
  }
  assert.equal(initial.size, 0);
});
