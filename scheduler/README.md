# Forklift Scheduler

The core API. It handles GitHub login, validates deployment requests, queues them to AWS SQS, and streams build files from S3 for the reverse proxy.

## Run
```sh
npm install
npm run dev                  # development (needs ts-node)
npm run build && npm start   # production
```
Listens on port 7005.

## Configuration
AWS credentials and region come from the standard AWS SDK settings.

| Variable | Purpose |
|---|---|
| `PORT` | Server port (default 7005) |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_REDIRECT_URI` | GitHub OAuth app |
| `AWS_RDS_CONFIG_HOST`, `AWS_RDS_PORT`, `AWS_RDS_USER`, `AWS_RDS_PASSWORD` | PostgreSQL (databases `auth` and `deployments`) |
| `AWS_DEPLOYMENT_JOB_QUEUE_URL` | SQS deployment queue |
| `S3_BUCKET` | Bucket sent to the builder (default `forklift-builds`) |

## Authentication
GitHub OAuth 2.0:
1. The client calls the login endpoint and gets the GitHub authorization URL.
2. The user approves the requested permissions.
3. GitHub redirects to the callback with a code.
4. The scheduler exchanges the code for an access token and creates a session.
5. The session ID is returned in the response and set as an HTTP-only cookie.

| Scope | Purpose |
|---|---|
| `user:email`, `read:user` | Read the user profile |
| `repo` | Access public and private repositories |
| `admin:repo_hook` | Create repository webhooks |

## API
All `/api` endpoints need the `sessionId` cookie from GitHub login.

| Method | Path | Purpose |
|---|---|---|
| GET | `/v1/github/login` | Returns the GitHub authorization URL |
| GET | `/auth/github/callback` | OAuth callback, creates the session |
| POST | `/csrf` | Returns the CSRF token |
| GET | `/proxy/*path` | Streams build files. Needs the `actual-forklift-host` header |

### Deployment endpoints
1. Add Repository - Add a new repository (Triggers deployment on the default branch) <br/>
   Endpoint: POST /api/v1/repository 
   Request Body 
    ```json
    {
    "name": "string",
    "domain": "string"
    }
    ```
    Response Body
    ```json
    {
        "repository": {
            "repo_id": "string",
            "user_id": "string",
            "repo_name": "string",
            "is_private": true,
            "created_at": "Date",
            "default_branch": "string"
        },
        "branch": {
            "branch_id": "string",
            "repo_id": "string",
            "branch_name": "string",
            "auto_deploy": true,
            "created_at": "Date",
            "updated_at": "Date"
        },
        "deployment": {
            "deployment_id": "string",
            "branch_id": "string",
            "status": "string",
            "commit_id": "string",
            "created_at": "Date"
        }
    }
    ```
2. Add Branch - Add a new branch (Triggers deployment on the specified valid branch) <br/>
   Endpoint: POST /api/v1/branch
   Body
    ```json
    {
    "repo_id": "string",
    "name": "string",
    "domain": "string"
    }
    ```
   Response Body
    ```json
    {
        "repository": {
            "repo_id": "string",
            "user_id": "string",
            "repo_name": "string",
            "is_private": true,
            "created_at": "Date",
            "default_branch": "string"
        },
        "branch": {
            "branch_id": "string",
            "repo_id": "string",
            "branch_name": "string",
            "auto_deploy": true,
            "created_at": "Date",
            "updated_at": "Date"
        },
        "deployment": {
            "deployment_id": "string",
            "branch_id": "string",
            "status": "string",
            "commit_id": "string",
            "created_at": "Date"
        }
    }
    ```

3. Auto Deploy - Create a push webhook on GitHub.<br/>
   Endpoint: POST /api/v1/hooks/merge
   Request Body
    ```json
    {
    "repository": "string"
    }
    ```
    Response Body
    ```json
    {
    "success": true
    }
    ```

## Known issues
- `POST /api/v1/deployment` is routed to the "add branch" handler. Redeploying an existing branch is not wired up.
- There is no rollback endpoint.
- The webhook URL is a placeholder (`https://your-webhook-url.com`).
- The access token and session are written to the logs at login.
- Build files are always read from the `forklift-builds` bucket, even if `S3_BUCKET` is set.
- `version.control.factory.ts` requires a `.ts` file path, which the compiled build does not contain.
- `mime-types` is used but not listed in `package.json`.
