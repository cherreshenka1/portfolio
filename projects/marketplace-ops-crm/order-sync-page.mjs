import { createOrderSyncWorkflow, runOrderSyncDemo } from "./order-sync.mjs";

const section = document.querySelector("#order-sync");
const run = section.querySelector("[data-run]");
const download = section.querySelector("[data-download]");
const status = section.querySelector("[role='status']");
const results = section.querySelector("#order-sync-results");
const summary = section.querySelector("#order-sync-summary");
const orders = section.querySelector("#order-sync-orders");
const orderStatuses = { packing: "Сборка", new: "Новый", shipped: "Отправлен" };

function appendRow(table, values) {
  const row = table.insertRow();
  for (const value of values) {
    row.insertCell().textContent = value;
  }
}

run.addEventListener("click", () => {
  const result = runOrderSyncDemo();
  summary.replaceChildren();
  orders.replaceChildren();
  appendRow(summary, ["Первая доставка", result.first.created, result.first.updated, result.first.unchanged]);
  appendRow(summary, ["Повтор", result.repeat.created, result.repeat.updated, result.repeat.unchanged]);
  for (const order of result.orders) {
    appendRow(orders, [order.marketplace, order.orderId, orderStatuses[order.status] ?? order.status]);
  }
  results.hidden = false;
  status.textContent = `В реестре ${result.orders.length} заказа. Повтор добавил ${result.repeat.created} новых записей.`;
});

download.addEventListener("click", () => {
  const content = JSON.stringify(createOrderSyncWorkflow(), null, 2);
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "marketplace-order-sync.workflow.json";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

run.disabled = false;
download.disabled = false;
