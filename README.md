# Forklift

Forklift builds React apps from GitHub repositories and hosts them on AWS. You connect a GitHub account, add a repository, and Forklift builds it and serves it on your chosen domain.

## Architecture
![Architecture](images/architecture_2.png)

Black arrows show the deployment process.<br/>
Red arrows show a client request to a hosted app, for example `quizzapp.forklift.com`.

## Services

| Folder | Service | Runs as | Port |
|---|---|---|---|
| [scheduler/](scheduler/README.md) | API, GitHub login, queues deployments, serves build files | Node.js (Express) | 7005 |
| [deployment/](deployment/README.md) | Reads the queue and starts build containers | Node.js worker | 7006 |
| [builder/](builder/README.md) | Clones, builds and uploads one app | ECS Fargate container (Python) | - |
| [completion-daemon/](completion-daemon/README.md) | Records the build result | AWS Lambda (Node.js) | - |
| [reverse-proxy/](reverse-proxy/README.md) | Entry point for hosted apps | Node.js | 7007 |

Each service has its own dependencies and is built on its own.

## How a deployment works
1. The user calls the scheduler API to add a repository or branch.
2. The scheduler saves the deployment as `QUEUED` and sends a message to SQS.
3. The deployment service reads the message, stores the GitHub token in Secrets Manager and starts a builder task on ECS.
4. The builder clones the repository, runs `npm install` and `npm run build`, and uploads the output to S3.
5. The builder invokes the completion daemon, which records the result and the domain.

## How a hosted app is served
The reverse proxy forwards the request to the scheduler. The scheduler finds the build for the domain and streams the files from S3.

## Requirements
- AWS: RDS (PostgreSQL), SQS, ECS Fargate, Secrets Manager, KMS, S3, Lambda
- A GitHub OAuth app
- Node.js and Python 3

The repository does not include the database schema scripts. The diagrams below show the tables.

## Database schemas
### Auth database
![Auth database schema](images/authdbschema.png)

### Deployments database
![Deployments database schema](images/deploymentdbschema.png)

## S3 build path
```
forklift-builds/{username}/{reponame}/{branch}/{version_id}/
```

## Screenshots
Request sent and queued for repository creation
![Alt Text](images/createreporeq.png)
<br/><br/>Picked up for deployment from queue
![Alt Text](images/pickedupfordeployment.png)
<br/><br/>Build Container Started and Running
![Alt Text](images/startingandrunningcontainer.png)
<br/><br/>Open the deployed app
![Alt Text](images/success.png)
<br/><br/>Reverse proxy in action
![Alt Text](images/reverseproxy.png)
<br/><br/>S3 Files
![Alt Text](images/s3.png)
