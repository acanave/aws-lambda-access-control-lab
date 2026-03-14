# aws-lambda-access-control-lab

## Overview

This repository is a focused serverless lab that exposes the same AWS Lambda function through three different front doors:

1. A public Lambda Function URL
2. A Lambda Function URL with shared-secret validation inside the function
3. An API Gateway HTTP API with IAM authorization in front of the function

The Lambda public response is intentionally simple. It serves a 'Matrix-themed' HTML page so the architectural differences stay visible. The real lesson is not the page itself. It is how the trust boundary changes as the function is exposed through different entry points.

Serverless architecture is less about the function itself and more about how the function is exposed and secured.

## Why This Lab Exists

Many serverless examples stop at "the function works." That misses the more important platform question: who is allowed to invoke it, how is that enforced, and where does that enforcement happen?

This lab was built to compare three progressively stronger access patterns against the same workload. It is meant to show architectural judgment, not just Lambda syntax.

These handlers use ES modules. If you deploy them as `.js` files in Lambda, add a `package.json` with `"type": "module"` or rename them to `.mjs`.
Version 2 also requires a `SHARED_SECRET` Lambda environment variable; when testing, send the same value in the `x-api-key` header.

## Architecture Progression

| Version | Architecture | Security Model | Best Use Case |
|--------|-------------|----------------|---------------|
| 1 | Client -> Lambda Function URL -> Lambda | HTTPS/TLS only, publicly invokable endpoint | Quick demos, disposable internal experiments, low-risk public content |
| 2 | Client -> Lambda Function URL -> Lambda header validation | HTTPS/TLS plus application-level shared secret in `x-api-key` | Lightweight gating for low-risk internal tools or controlled demos |
| 3 | Client -> API Gateway HTTP API -> Lambda | HTTPS/TLS plus SigV4-authenticated IAM authorization at API Gateway | Production-facing internal APIs, controlled service-to-service access, enterprise AWS environments |

## Architecture Diagrams

### Version 1: Public Lambda Function URL

```text
+--------+     HTTPS      +----------------------+     Invoke     +--------+
| Client | -------------> | Lambda Function URL  | -------------> | Lambda |
+--------+                +----------------------+                +--------+
```

### Version 2: Lambda Function URL With Header-Based Shared Secret

```text
+--------+     HTTPS      +----------------------+     Invoke     +----------------------+
| Client | -------------> | Lambda Function URL  | -------------> | Lambda + Header Gate |
+--------+                +----------------------+                +----------------------+
```

### Version 3: API Gateway HTTP API With IAM Authorization

```text
+--------+     HTTPS + SigV4      +--------------------------+     Invoke     +--------+
| Client | ---------------------> | API Gateway HTTP API     | -------------> | Lambda |
+--------+                        | IAM authorization layer  |                +--------+
                                  +--------------------------+
```

## What Changes Across The Three Versions

### Version 1: Public Lambda Function URL

The function is directly reachable over a public HTTPS endpoint. Transport security is present because the request uses TLS, but there is no identity check at the application boundary. Anyone with the URL can invoke the function.

### Version 2: Lambda Function URL With Header-Based Shared Secret

The endpoint is still public at the network edge, but the function now inspects the `x-api-key` header and rejects requests that do not present the expected secret. This is application-level access control implemented inside Lambda.

### Version 3: API Gateway HTTP API With IAM Authorization

The trust boundary moves in front of the function. API Gateway validates the SigV4-signed request and the caller's IAM permissions before Lambda is invoked. Unauthorized requests are blocked by the gateway, not by function code.

## Why The Trust Boundary Matters

The same business logic can look very different operationally depending on where authorization happens.

- In Version 1, the Lambda function is both the compute layer and the public edge.
- In Version 2, the function is still exposed publicly, but now it also owns request validation logic.
- In Version 3, the function becomes a backend target behind a dedicated API layer. Security enforcement is externalized to AWS infrastructure.

That shift is the core point of the lab. The function does not become more sophisticated. The architecture around it does.

## Use Cases

### Version 1

- Public proof-of-concept endpoint
- Temporary demo page
- Low-risk content where exposure is acceptable

### Version 2

- Lightweight gating for an internal demo
- Simple partner preview with a shared secret
- Transitional pattern when stronger controls are not yet justified

### Version 3

- Internal platform APIs
- Service-to-service access within AWS
- Environments where identity, permission boundaries, and auditability matter

## Testing

For `curl` examples, expected results, and screenshot targets for all three versions, see [docs/testing.md](./docs/testing.md).

## Lessons Learned

- HTTPS protects the transport, not the business decision of who should be allowed in.
- A shared secret in a header is better than a fully public endpoint, but it still leaves authorization logic inside application code.
- API Gateway with IAM authorization creates a cleaner separation of responsibilities by enforcing access before Lambda runs.
- Stronger access control is often an architectural choice at the edge, not an implementation detail in the handler.


## Summary

This lab shows a simple but important progression in serverless design. The Lambda function stays nearly the same, while the exposure model, authorization posture, and operational shape change significantly.

That is the point: in serverless systems, the security story is defined less by the function body and more by the boundary in front of it.
