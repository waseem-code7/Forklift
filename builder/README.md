# Forklift Builder

A short-lived Linux container. It clones the target repository, runs `npm install` and `npm run build`, uploads the output to S3 and invokes the `forklift-completion-deamon` Lambda with the result. Then it exits.

## Build the image
```sh
docker build -t forklift-builder .
```
The deployment service starts this image as an ECS task.

## Configuration
The deployment service sets these variables. The task role needs access to Secrets Manager, S3 and Lambda.

| Variable | Purpose |
|---|---|
| `GIT_ACCESS_TOKEN_KEY` | Secrets Manager ID that holds the GitHub token |
| `GIT_USER_NAME`, `GIT_REPO_NAME`, `BRANCH_NAME` | What to clone |
| `S3_BUCKET`, `VERSION_ID`, `DOMAIN` | Where to publish |
| `DEPLOYMENT_ID`, `REPO_ID`, `BRANCH_ID`, `REQUEST_TYPE` | Deployment record details |

To run outside a container, change the hardcoded local path in `utils/common.py`.

## Known issues
- The build output folder is detected as the new folder that appears after `npm run build`.
- A failed `npm` command does not stop the run by its exit code.
