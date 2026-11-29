---
title: Lead intake API quickstart
lang: en
---

# Lead intake API quickstart

Use this local CRM demo to submit a synthetic viewing request and verify that retries create just one lead. The server keeps event decisions and accepted leads in memory until it stops.

## Start the server

You’ll need Node.js 24 or later and `curl`. From the repository root, run the following command.

```sh
node projects/real-estate-lead-room/lead-intake-http.mjs
```

## Submit a request and retry it

In a second terminal with a POSIX shell such as Bash, send a viewing request.

```sh
payload='{"eventId":"quickstart-viewing-1","type":"viewing","name":"Demo Client","email":"demo@example.test","propertyId":"demo-flat-2"}'
curl -si http://127.0.0.1:8787/lead-events \
  -H 'Content-Type: application/json' \
  --data "$payload"
```

The response is `201 Created`. Its body contains `result.status: "accepted"`, `result.queue: "viewings"`, and `duplicate: false`.

If the first response gets lost, resend the full request with the same `eventId`.

```sh
curl -si http://127.0.0.1:8787/lead-events \
  -H 'Content-Type: application/json' \
  --data "$payload"
curl -si http://127.0.0.1:8787/leads
```

If the server already accepted the event, the retry returns `200 OK`, the original result, and `duplicate: true`. If the first request never arrived, the retry returns `201 Created` and creates the lead. A fresh server lists one lead in either case.

## Fix a rejected request

Try a new viewing request without a property ID.

```sh
curl -si http://127.0.0.1:8787/lead-events \
  -H 'Content-Type: application/json' \
  --data '{"eventId":"quickstart-viewing-2","type":"viewing","name":"Demo Client","email":"demo@example.test"}'
```

The server returns HTTP `422` with `result.errors: ["propertyId"]`. Add the missing field and submit the correction with a new `eventId`. Reusing the rejected ID returns its saved decision.

See the [OpenAPI specification](lead-intake.openapi.json) for request fields, responses, and examples.
