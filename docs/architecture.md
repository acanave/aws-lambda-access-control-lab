# Architecture

This lab compares three ways to expose the same Lambda-backed response. The function output stays simple. The interesting change is the security boundary in front of it.

## Version 1: Public Lambda Function URL

### Flow

`Client -> Lambda Function URL -> Lambda`

```text
+--------+     HTTPS      +----------------------+     Invoke     +--------+
| Client | -------------> | Lambda Function URL  | -------------> | Lambda |
+--------+                +----------------------+                +--------+
```

### What It Is

Lambda Function URLs provide a direct HTTPS endpoint for a Lambda function. In this version, the URL is public and does not require an identity check beyond reaching the endpoint.

### Trust Boundary

The trust boundary is effectively inside the function invocation path because the endpoint itself is openly reachable. TLS protects the connection in transit, but there is no application-level or IAM-based gate deciding who may invoke it.

### Strengths

- Fastest path to exposure
- Minimal infrastructure to configure
- Useful for demos and disposable experiments

### Limitations

- Anyone with the URL can invoke it
- No meaningful access control beyond transport security
- Weak fit for internal APIs or sensitive workflows

### Real-World Use Cases

- Public demo endpoints
- Static or low-risk response experiments
- Short-lived proof-of-concept interfaces

## Version 2: Lambda Function URL With Header Validation

### Flow

`Client -> Lambda Function URL -> Header Validation in Lambda -> Lambda response`

```text
+--------+     HTTPS      +----------------------+     Invoke     +---------------------+
| Client | -------------> | Lambda Function URL  | -------------> | Lambda + Header Gate |
+--------+                +----------------------+                +---------------------+
```

### What It Is

The function is still exposed through a public Function URL, but Lambda now inspects the incoming `x-api-key` header and compares it with a shared secret.

### Trust Boundary

The trust boundary is inside the Lambda handler. Transport security still comes from HTTPS/TLS, while access control is implemented in application code after the request has already reached the function.

### Strengths

- Simple upgrade from a fully public endpoint
- No additional service required in front of Lambda
- Good for demonstrating application-level request validation

### Limitations

- The endpoint remains publicly reachable
- Unauthorized requests still consume Lambda invocations
- Shared secrets are operationally weaker than identity-based authorization
- Secret rotation and distribution become an application concern

### Real-World Use Cases

- Lightweight internal tooling
- Controlled demos with a small audience
- Transitional pattern before moving to stronger edge authorization

## Version 3: API Gateway HTTP API With IAM Authorization

### Flow

`Client -> API Gateway (IAM Auth) -> Lambda`

```text
+--------+     HTTPS + SigV4      +--------------------------+     Invoke     +--------+
| Client | ---------------------> | API Gateway HTTP API     | -------------> | Lambda |
+--------+                        | IAM authorization layer  |                +--------+
                                  +--------------------------+
```

### What It Is

API Gateway HTTP API sits in front of Lambda and enforces AWS IAM authorization. The caller must send a valid SigV4-signed request and also be allowed to invoke the route through `execute-api:Invoke`.

### Trust Boundary

The trust boundary moves to API Gateway. Authorization happens before Lambda runs, so the function can stay focused on business logic instead of request admission.

### Strengths

- Unauthorized requests are blocked before Lambda execution
- Stronger identity and permission model through IAM
- Better fit for audited, production-shaped access patterns
- Cleaner separation between edge security and application code

### Limitations

- More infrastructure than a direct Function URL
- Clients must support SigV4 signing
- Browser address bar requests will not automatically sign IAM-protected calls

### Real-World Use Cases

- Internal APIs used by engineers or workloads in AWS
- Service-to-service integrations
- Enterprise environments where identity, permission scoping, and auditability matter

## Takeaway

All three versions can return the same payload. What changes is the enforcement point:

- Version 1 relies only on HTTPS transport security.
- Version 2 adds application-level shared-secret validation inside Lambda.
- Version 3 pushes authorization to API Gateway with IAM and SigV4.

That progression is the core architectural lesson of the lab.