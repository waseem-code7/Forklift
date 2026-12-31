# Forklift Reverse Proxy

The entry point for hosted apps. It forwards each request to the scheduler's `/proxy` route and passes the original host in the `Actual-Forklift-Host` header. It does not access S3 itself.

## Run
```sh
npm install
npm run build
npm start
```
Listens on port 7007 and forwards to `http://localhost:7005`, so it expects the scheduler on the same host. Both values are hardcoded.
