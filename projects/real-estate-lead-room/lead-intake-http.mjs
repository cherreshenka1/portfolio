import { createServer } from "node:http";
import { applyLeadEvent, listAcceptedLeads } from "./lead-intake.mjs";

const maxBodyBytes = 16 * 1024;

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(body));
}

export function createLeadIntakeServer() {
  let receipts = new Map();

  return createServer(async (request, response) => {
    const [path] = request.url.split("?", 1);

    if (request.method === "GET" && path === "/leads") {
      sendJson(response, 200, { leads: listAcceptedLeads(receipts) });
      return;
    }
    if (request.method !== "POST" || path !== "/lead-events") {
      request.resume();
      sendJson(response, 404, { error: "not_found" });
      return;
    }

    const mediaType = request.headers["content-type"]?.split(";", 1)[0].trim().toLowerCase();
    if (mediaType !== "application/json") {
      request.resume();
      sendJson(response, 415, { error: "unsupported_media_type" });
      return;
    }

    const chunks = [];
    let receivedBytes = 0;
    try {
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        receivedBytes += chunk.length;
        if (receivedBytes > maxBodyBytes) {
          request.resume();
          sendJson(response, 413, { error: "body_too_large" });
          return;
        }
        chunks.push(chunk);
      }
    } catch {
      // The client disconnected before completing the request.
      return;
    }

    let event;
    try {
      event = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)));
    } catch {
      sendJson(response, 400, { error: "invalid_json" });
      return;
    }
    if (!event || typeof event !== "object" || Array.isArray(event)) {
      sendJson(response, 400, { error: "invalid_json" });
      return;
    }

    const next = applyLeadEvent(receipts, event);
    receipts = next.receipts;
    const { result, duplicate } = next;
    const status = duplicate ? 200 : result.status === "accepted" ? 201 : 422;
    sendJson(response, status, { result, duplicate });
  });
}

if (import.meta.main) {
  createLeadIntakeServer().listen(8787, "127.0.0.1", () => {
    console.log("CRM demo API: http://127.0.0.1:8787");
  });
}
