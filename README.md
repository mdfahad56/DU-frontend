# Blood donation platform · React client

![React](https://img.shields.io/badge/React-17263C?style=flat-square&logo=react&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-17263C?style=flat-square&logo=javascript&logoColor=white) ![Socket.io](https://img.shields.io/badge/Socket.io-17263C?style=flat-square&logo=socket.io&logoColor=white)

Create a blood request, track responses and receive notifications when the backend finds a match. This is the web client built for DU Hacks 5.0. It needs the [Express and MongoDB backend](https://github.com/mdfahad56/DU-backend).

[Request form](src/pages/CreateRequest.js) · [Request details](src/pages/RequestDetails.js) · [Inventory](src/pages/Inventory.js) · [Notifications](src/pages/Notifications.js)

## Architecture

```mermaid
flowchart LR
  A[Request form] -->|HTTP POST| B[Express API]
  B --> C[(MongoDB)]
  B -->|Notification| D[Socket.IO]
  D -->|User room| E[Recipient browser]
  E -->|View or respond| B
```

## How it works

1. A signed-in user submits the requested blood group, units, urgency and other details. The React form sends the request to the API.
2. The server stores the request and checks donor records and blood bank inventory. Each connected client emits `join-room` with its user ID.
3. The client listens for `notification` events and prepends new items to its notification list. Recipients can open the request and respond through the API.

## Run locally

Start the [backend](https://github.com/mdfahad56/DU-backend#run-locally) first and check [its health endpoint](http://localhost:5000/api/health). Install Node.js and npm, then run from this repository root

```bash
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). For a different server, create `.env.local` with these settings and restart the client. Keep the `/api` suffix on the HTTP endpoint only.

```dotenv
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

## Try it in two sessions

Use separate browser profiles with fictional accounts. Keep an available donor signed in, then create a request with the same blood group from the other account. Check the donor’s notifications and open the request details. If pages load but alerts do not arrive, verify the socket URL and reconnect the donor session.

Use synthetic data for demos. A software match does not establish medical eligibility.
