const queues = new Map([
  ["buy", "sales"],
  ["rent", "rentals"],
  ["viewing", "viewings"],
]);
const identifier = /^[a-z0-9][a-z0-9._:-]{0,99}$/i;
const emailAddress = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const groupedInteger = /^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/u;

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeEmail(value) {
  const email = text(value);
  if (!emailAddress.test(email)) return "";

  const [local, domain] = email.split("@");
  return `${local}@${domain.toLowerCase()}`;
}

function positiveInteger(value) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!groupedInteger.test(trimmed)) return null;

    value = Number(trimmed.replace(/[ \u00a0\u202f]/gu, ""));
  }
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function reject(eventId, errors) {
  return Object.freeze({ status: "rejected", eventId, errors: Object.freeze(errors) });
}

export function applyLeadEvent(receipts, event) {
  const eventId = text(event?.eventId);
  if (!identifier.test(eventId)) {
    return { receipts, result: reject(null, ["eventId"]), duplicate: false };
  }

  if (receipts.has(eventId)) {
    return { receipts, result: receipts.get(eventId), duplicate: true };
  }

  const type = text(event.type).toLowerCase();
  const lead = {
    eventId,
    type,
    name: text(event.name).replace(/\s+/gu, " "),
    email: normalizeEmail(event.email),
  };
  const queue = queues.get(type);
  const errors = [];
  if (!queue) errors.push("type");
  if (!lead.name) errors.push("name");
  if (!lead.email) errors.push("email");

  if (type === "buy" || type === "rent") {
    lead.budgetRub = positiveInteger(event.budgetRub);
    lead.rooms = positiveInteger(event.rooms);
    if (lead.budgetRub === null) errors.push("budgetRub");
    if (lead.rooms === null) errors.push("rooms");
  } else if (type === "viewing") {
    lead.propertyId = text(event.propertyId);
    if (!identifier.test(lead.propertyId)) errors.push("propertyId");
  }

  const result = errors.length
    ? reject(eventId, errors)
    : Object.freeze({ status: "accepted", eventId, queue, lead: Object.freeze(lead) });
  return { receipts: new Map(receipts).set(eventId, result), result, duplicate: false };
}

export function listAcceptedLeads(receipts) {
  return [...receipts.values()]
    .filter((result) => result.status === "accepted")
    .map((result) => result.lead);
}
