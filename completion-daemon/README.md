# Forklift Completion Daemon

An AWS Lambda function that records the build result. On success it marks the deployment `COMPLETED` and saves the version and domain. On failure it marks the deployment `FAILED`.

## Deploy
The function name the builder calls is `forklift-completion-deamon`. The handler is `index.handler`.
```sh
npm install
zip -r forklift-lambda.zip index.js package.json node_modules
```
Upload the zip to Lambda.

## Configuration
| Variable | Purpose |
|---|---|
| `DB_SECRETS_KEY` | Secrets Manager ID with `host`, `port`, `username`, `password` |
| `DATABASE` | Database name (`deployments`) |

## Known issues
- The handler expects `event.body` to be a JSON string with a `message` field. The builder sends the fields at the top level, so the function returns 400 and records nothing.
- `message` is declared inside the `try` block, so the error handler cannot read it.
