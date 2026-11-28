import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { createOrderSyncWorkflow, runOrderSyncDemo } from "./order-sync.mjs";

test("the first delivery creates three orders and replay creates no duplicates", () => {
  const result = runOrderSyncDemo();

  assert.deepEqual(result.first, { created: 3, updated: 0, unchanged: 0 });
  assert.deepEqual(result.repeat, { created: 0, updated: 0, unchanged: 3 });
  assert.equal(result.orders.length, 3);
});

test("the same order ID on two marketplaces preserves both records", () => {
  const { orders } = runOrderSyncDemo();

  assert.deepEqual(orders.filter(({ orderId }) => orderId === "1042"), [
    { marketplace: "Ozon", orderId: "1042", status: "packing" },
    { marketplace: "Wildberries", orderId: "1042", status: "new" },
  ]);
});

test("the exported workflow connects its manual trigger and reproduces the demo result", () => {
  const workflow = JSON.parse(JSON.stringify(createOrderSyncWorkflow()));
  const [trigger, code] = workflow.nodes;

  assert.equal(workflow.active, false);
  assert.equal(trigger.type, "n8n-nodes-base.manualTrigger");
  assert.equal(code.type, "n8n-nodes-base.code");
  assert.deepEqual(workflow.connections[trigger.name], {
    main: [[{ node: code.name, type: "main", index: 0 }]],
  });

  const exportedResult = runInNewContext(
    `(function () {\n${code.parameters.jsCode}\n})()`,
    {},
    { timeout: 1000 },
  );

  // Use the JSON representation to compare values from different VM contexts.
  assert.deepEqual(JSON.parse(JSON.stringify(exportedResult)), [{ json: runOrderSyncDemo() }]);
});
