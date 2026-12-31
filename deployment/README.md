# Forklift Deployment

Reads deployment messages from AWS SQS and starts a builder task on ECS Fargate. It stores the user's GitHub token in AWS Secrets Manager for the builder, passes the build settings as environment variables, and sets the deployment to `BUILD_IN_PROGRESS`.

## Run
```sh
npm install
npm run build
node dist/index.js
```
Starts a gRPC server on port 7006 and polls the queue every 15 seconds.

## Configuration
AWS credentials and region come from the standard AWS SDK settings.

| Variable | Purpose |
|---|---|
| `AWS_SQS_URL` | Deployment queue (same queue the scheduler writes to) |
| `AWS_ECS_CLUSTER` | ECS cluster |
| `AWS_TASK_DEFINATION` | Builder task definition (spelled this way in the code) |
| `KMS_KEY_ARN` | Key that encrypts the stored token |
| `AWS_RDS_PORT`, `AWS_RDS_USER`, `AWS_RDS_PASSWORD` | PostgreSQL |

The database host and the subnet ID are hardcoded in `src/config/`. The container name in the task definition must be `forklift-builder-container`.

## Known issues
- `proto/deployment.proto` defines a `Secret` service, but the server does not register it.
- A message is deleted from the queue even when the deployment fails, so it is not retried.
