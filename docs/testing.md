# Testing Guide

Use the examples below to validate the three exposure patterns. Replace the placeholder URLs with your deployed endpoints.

## Version 1: Public Lambda Function URL

This version is publicly invokable over HTTPS. TLS protects the transport, but there is no application-level or IAM-based access check.

```bash
curl -i https://your-public-function-url.lambda-url.us-east-1.on.aws/
```

Expected result: `200 OK`


![Public Function URL returning 200](../images/docs/public-function-url-200.png)

## Version 2: Lambda Function URL With Header-Based Shared Secret

This version still uses a public Function URL, but the Lambda handler validates the `x-api-key` header inside the function.
For public sharing, this repository does not include a live demo value. Configure your own `SHARED_SECRET` environment variable in Lambda and send the same value in the request header.

### Without Header

```bash
curl -i https://your-header-protected-function-url.lambda-url.us-east-1.on.aws/
```

Expected result: `403 Forbidden`

![Header auth missing key returning 403](../images/docs/header-auth-403.png)

### With Correct Header

```bash
curl -i \
  -H "x-api-key: <your-demo-key>" \
  https://your-header-protected-function-url.lambda-url.us-east-1.on.aws/
```

Expected result: `200 OK`

![Header auth with valid key returning 200](../images/docs/header-auth-200.png)

## Version 3: API Gateway HTTP API With IAM Authorization

This version places API Gateway in front of Lambda and enables IAM authorization on the route. API Gateway evaluates the SigV4-signed request and the caller's IAM permissions before forwarding traffic to Lambda.

### Unsigned Request

```bash
curl -i https://your-api-id.execute-api.us-east-1.amazonaws.com/
```

Expected result: `403 Forbidden`

This is expected because a plain browser request or plain `curl` request is not automatically SigV4-signed.

Example output screenshot:

![Unsigned API Gateway request returning 403](../images/docs/api-gateway-unsigned-403.png)

### Signed Request

The caller must both:

- send a valid SigV4-signed request
- have `execute-api:Invoke` permission for the API route

Example using environment variables for AWS credentials:

```bash
curl -i \
  --aws-sigv4 "aws:amz:us-east-1:execute-api" \
  --user "$AWS_ACCESS_KEY_ID:$AWS_SECRET_ACCESS_KEY" \
  -H "x-amz-security-token: $AWS_SESSION_TOKEN" \
  https://your-api-id.execute-api.us-east-1.amazonaws.com/
```

Expected result: `200 OK`

Screenshot placeholder:

![Signed API Gateway request returning 200](../images/docs/api-gateway-signed-200.png)

If you are using long-lived access keys, the session token header is not needed. If you are using temporary credentials from AWS SSO, STS, or an assumed role, include `x-amz-security-token`.

## Notes

- A browser address bar will not automatically sign IAM-protected API Gateway requests.
- API Gateway blocks unauthorized requests before Lambda runs.
- For Version 3, CloudWatch logs should show successful invocations only for authorized requests that reach Lambda.

