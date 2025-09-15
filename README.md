# @bwisemedia/bwise-logger

A **Winston-based logger** with optional **TCP** and **HTTP** transports.
Supports both **ESM** and **CommonJS**, and behaves like `console.log` (multiple arguments).

---

## Features

* ✅ Works in **ESM** (`import`) and **CJS** (`require`)
* ✅ Multiple arguments like `console.log("a", "b", obj)`
* ✅ Environment-based configuration (`.env`)
* ✅ TCP transport (send logs to a remote collector)
* ✅ HTTP transport (send logs to an API endpoint)
* ✅ Pretty print in development, JSON in production

---

## Installation

```bash
npm install @bwisemedia/bwise-logger
```

---

## Usage

### ESM

```js
import logger from "@bwisemedia/bwise-logger";

logger.info("Server started", { port: 3000 });
logger.error("Error:", new Error("Something failed"));
```

### CommonJS

```js
const logger = require("@bwisemedia/bwise-logger").default;

logger.debug("Debug message", { details: "extra info" });
```

---

## Environment Variables

See `.env.example`:

| Variable             | Default       | Description                      |
| -------------------- | ------------- | -------------------------------- |
| `APP_NAME`           | `unknown-app` | Application name                 |
| `APP_ENV`            | `development` | Environment (dev/prod/test)      |
| `LOGGER_MIN_LEVEL`   | `info`        | Log level threshold              |
| `LOGGER_SEND_TO_ELK` | `true`        | Enable/disable remote transports |
| `TCP_LOGGER_HOST`    | `127.0.0.1`   | TCP log server host              |
| `TCP_LOGGER_PORT`    | `5000`        | TCP log server port              |
| `HTTP_LOGGER_URL`    | -             | HTTP endpoint for logs           |
| `HTTP_LOGGER_TOKEN`  | -             | Auth token for HTTP logs         |

---

## Example with TCP Transport

```bash
APP_NAME=my-service \
LOGGER_SEND_TO_ELK=true \
TCP_LOGGER_HOST=logs.internal \
TCP_LOGGER_PORT=9000 \
node app.js
```

## Example with HTTP Transport

```bash
APP_NAME=my-service \
LOGGER_SEND_TO_ELK=true \
HTTP_LOGGER_URL=https://logserver/api/logs \
HTTP_LOGGER_TOKEN=abc123 \
node app.js
```

---

## Development

```bash
npm run build
npm link
```

Then in another project:

```bash
npm link @bwisemedia/bwise-logger
```

---

## Release

1. Update version:

   ```bash
   npm version patch
   ```
2. Push with tags:

   ```bash
   git push --follow-tags
   ```
3. GitHub Actions will build & publish automatically to npm.

---

## License

MIT
