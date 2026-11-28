import { runLeadIntakeDemo } from "./lead-intake-demo.mjs";

const section = document.querySelector("#lead-intake");
const runButton = section.querySelector("[data-run]");
const status = section.querySelector("[role='status']");
const results = section.querySelector("[data-results]");
const rows = results.querySelector("tbody");
const queueNames = { sales: "Продажи", rentals: "Аренда", viewings: "Показы" };
const fieldNames = { email: "почта", propertyId: "ID объекта" };

runButton.addEventListener("click", () => {
  const { deliveries, leads } = runLeadIntakeDemo();
  rows.replaceChildren();

  for (const delivery of deliveries) {
    const row = rows.insertRow();
    const outcome = delivery.status === "accepted" ? "Принята" : "Отклонена";
    const detail = delivery.status === "accepted"
      ? queueNames[delivery.queue]
      : delivery.errors.map((field) => fieldNames[field] ?? field).join(", ");
    row.insertCell().textContent = delivery.eventId;
    row.insertCell().textContent = delivery.duplicate ? "Повтор без новой записи" : outcome;
    row.insertCell().textContent = detail;
  }

  results.hidden = false;
  status.textContent = `В реестре ${leads.length} заявки. Ошибка и повтор видны в журнале.`;
});

runButton.disabled = false;
