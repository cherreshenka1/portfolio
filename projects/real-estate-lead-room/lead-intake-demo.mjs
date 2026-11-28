import { applyLeadEvent, listAcceptedLeads } from "./lead-intake.mjs";

export function runLeadIntakeDemo() {
  const events = [
    {
      eventId: "demo-buy-01", type: " BUY ", name: " Клиент   Демо ",
      email: " buyer@EXAMPLE.TEST ", budgetRub: "8 500 000", rooms: " 2 ",
    },
    {
      eventId: "demo-rent-01", type: "rent", name: "Клиент Аренда",
      email: "tenant@example.test", budgetRub: 45_000, rooms: 1,
    },
    {
      eventId: "demo-viewing-01", type: "viewing", name: "Клиент Показ",
      email: "viewer@example.test", propertyId: "demo-flat-2",
    },
    {
      eventId: "demo-invalid-01", type: "viewing", name: "Клиент Демо",
      email: "invalid", propertyId: "",
    },
  ];

  let receipts = new Map();
  const deliveries = [...events, events[0]].map((event) => {
    const outcome = applyLeadEvent(receipts, event);
    receipts = outcome.receipts;
    return { duplicate: outcome.duplicate, ...outcome.result };
  });

  return { deliveries, leads: listAcceptedLeads(receipts) };
}
