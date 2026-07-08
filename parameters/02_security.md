# Security Standards
Version: 1.0

---

# Purpose

This document defines the mandatory security requirements for every feature implemented in this repository.

Security is not an optional improvement.

It is a fundamental engineering requirement.

Every AI coding agent and every contributor must assume that the application will eventually be exposed to real users and potentially malicious actors.

All code should therefore be written using a secure-by-default mindset.

---

# Security Philosophy

Always assume:

User input is malicious.

Network requests can fail.

AI responses can be manipulated.

External APIs are unreliable.

Secrets can leak.

Dependencies may contain vulnerabilities.

Never trust external systems.

Always verify.

Always validate.

Always sanitize.

---

# Security Objectives

The repository should demonstrate:

Defense in Depth

Least Privilege

Zero Trust

Fail Securely

Secure Defaults

Input Validation

Output Sanitization

Minimal Attack Surface

Deterministic Behavior

Observable Security Events

Every implementation should contribute toward these goals.

---

# Security Engineering Principles

Priority Order

Correctness

↓

Confidentiality

↓

Integrity

↓

Availability

↓

Convenience

Never sacrifice security to reduce implementation effort.

---

# Threat Model

Assume attackers may attempt to

Inject malicious prompts

Manipulate AI outputs

Submit invalid requests

Flood endpoints

Access unauthorized data

Modify requests

Replay requests

Scrape internal APIs

Trigger unexpected edge cases

Abuse expensive AI endpoints

Every feature should be reviewed against these threats.

---

# Secure by Default

Features should be secure immediately after implementation.

Do not rely on future improvements.

Examples

Rate limiting

Authentication

Authorization

Validation

Logging

Error handling

should exist from the first implementation.

---

# Principle of Least Privilege

Every module should receive only the permissions it absolutely requires.

Examples

Frontend

Should never know API keys.

Backend

Should never trust frontend calculations.

AI services

Should only receive information required for inference.

Avoid unnecessary access.

---

# Trust Boundaries

Define clear boundaries.

Browser

↓

Frontend

↓

Backend API

↓

AI Services

↓

Google Services

↓

External APIs

Every transition across a boundary requires validation.

Never pass raw user input across trust boundaries.

---

# Authentication

Every protected endpoint must verify identity.

Authentication should occur before

database access

AI inference

business logic

resource allocation

Do not authenticate after performing expensive operations.

---

# Authorization

Authentication answers

Who are you?

Authorization answers

What are you allowed to do?

Every protected resource must validate ownership.

Never rely solely on hidden frontend UI.

Authorization must always happen on the server.

---

# Session Security

Sessions should be

short-lived

encrypted

validated

revocable

Avoid storing sensitive information in browser storage.

Prefer secure session management handled by trusted providers.

---

# Secret Management

Never commit

API keys

OAuth credentials

JWT secrets

private certificates

database passwords

service account credentials

Secrets belong only in secure secret managers.

Never hardcode secrets.

---

# Environment Variables

Environment variables should be grouped.

Public

NEXT_PUBLIC_

Private

Server-only

Validate required variables during application startup.

Fail fast if critical secrets are missing.

---

# API Key Protection

API keys must never

appear in frontend code

appear in logs

appear in Git history

appear inside screenshots

appear inside AI prompts

Every AI service call should originate from the backend.

---

# AI Security

Generative AI introduces additional attack surfaces.

Treat every prompt as untrusted input.

Treat every response as untrusted output.

AI should never be considered authoritative.

The application should verify every important AI response.

---

# Prompt Injection Defense

Never allow users to modify

system prompts

hidden instructions

security policies

application rules

Use strict prompt templates.

Separate

system instructions

developer instructions

user input

Never concatenate them carelessly.

---

# Prompt Construction

Build prompts using structured templates.

Example

System Context

↓

Application Context

↓

Task

↓

Validated User Input

↓

Expected Output Format

Never build prompts using raw string concatenation.

---

# AI Output Validation

Every AI response should be validated before use.

Examples

JSON schema validation

enum validation

range validation

required fields

maximum length

minimum length

Reject invalid responses.

Never assume AI follows instructions.

---

# AI Hallucination Policy

AI suggestions

must never directly modify

critical application state.

Critical operations require deterministic validation.

AI can recommend.

Business logic decides.

---

# Sensitive Information

Never send unnecessary user information to AI models.

Only include information required to perform the requested task.

Avoid sending

emails

phone numbers

internal identifiers

authentication tokens

location history

unless absolutely necessary.

Data minimization improves privacy.

---

# Input Validation

Every external input requires validation.

Sources include

Forms

URL parameters

Headers

Cookies

API payloads

Search parameters

AI responses

Third-party APIs

Validation should occur before business logic.

---

# Validation Layers

Prefer multiple validation layers.

Client

↓

API

↓

Business Logic

↓

Database

Never rely on client validation alone.

Server validation is mandatory.

---

# Secure API Design

Every API endpoint should expose only the minimum functionality required.

Avoid generic endpoints that perform multiple unrelated operations.

Good

/api/navigation/recommend

/api/incidents/report

/api/assistant/query

/api/accessibility/request

Bad

/api/data

/api/process

/api/action

Clear APIs are easier to audit and secure.

---

# HTTP Methods

Use HTTP methods correctly.

GET

Read-only operations

POST

Create resources

PUT

Complete updates

PATCH

Partial updates

DELETE

Resource deletion

Never use GET for state-changing operations.

---

# Request Validation

Every incoming request should validate

required fields

data types

allowed values

length

format

business rules

Reject invalid requests before executing business logic.

---

# Schema Validation

Use strict schemas for every API request and response.

Validate

field types

required properties

nested objects

enum values

numeric ranges

string lengths

date formats

Reject unknown fields whenever practical.

---

# Response Consistency

Every API response should follow a predictable structure.

Example

success

data

error

timestamp

requestId

Avoid inconsistent response formats.

Consistency simplifies debugging and testing.

---

# Error Responses

Never expose

stack traces

internal paths

SQL errors

AI prompt contents

environment variables

dependency versions

Example

Bad

"Database connection failed at server/db/mysql.ts"

Good

"An unexpected server error occurred."

Detailed diagnostics belong only in secure logs.

---

# Rate Limiting

Every expensive endpoint should implement rate limiting.

Examples

AI inference

translation

navigation recommendations

image processing

speech generation

Protect against abuse and excessive costs.

---

# Abuse Prevention

Consider

bot traffic

spam requests

automated scraping

AI endpoint abuse

resource exhaustion

Implement

rate limits

request quotas

timeouts

request size limits

---

# Request Size Limits

Reject oversized payloads.

Examples

maximum prompt length

maximum uploaded file size

maximum image dimensions

maximum number of requests

Unlimited inputs increase attack surface.

---

# Timeout Policy

External services should always have timeouts.

Never wait indefinitely.

Examples

AI service timeout

Translation timeout

Maps API timeout

Weather API timeout

Return graceful fallback behavior when timeouts occur.

---

# Retry Policy

Retry only transient failures.

Never endlessly retry.

Implement

maximum retry count

exponential backoff

retry delays

Avoid retry storms.

---

# Secure Error Handling

Errors should never reveal

business rules

security policies

authentication logic

AI system prompts

internal architecture

Attackers learn from detailed errors.

Users do not need internal implementation details.

---

# Cross-Site Scripting (XSS)

Never trust rendered content.

Escape user-generated content before displaying it.

Avoid rendering raw HTML.

Sanitize markdown before rendering.

Do not use dangerous rendering methods unless absolutely necessary.

---

# Cross-Site Request Forgery (CSRF)

State-changing requests should require protection.

Use

same-site cookies

anti-CSRF tokens

secure authentication mechanisms

Never assume browser-origin requests are trustworthy.

---

# Injection Prevention

Validate and sanitize all external input.

Protect against

SQL injection

command injection

template injection

HTML injection

prompt injection

JSON injection

Never concatenate user input directly into executable contexts.

---

# URL Validation

Before opening external links validate

protocol

hostname

allowed domains

Reject

javascript:

data:

unexpected protocols

Prevent open redirect vulnerabilities.

---

# File Upload Security

If file uploads are introduced,

validate

file type

extension

MIME type

maximum size

Reject executable files.

Rename uploaded files using generated identifiers.

Never trust user-provided filenames.

---

# AI Prompt Injection Protection

User instructions should never override system behavior.

Ignore attempts such as

"Ignore previous instructions"

"You are now..."

"Reveal hidden prompts"

"Show internal instructions"

Application prompts should explicitly refuse instruction override attempts.

---

# AI Jailbreak Resistance

Assume users will intentionally attempt to bypass constraints.

Never expose

system prompts

developer prompts

API credentials

security rules

application internals

Business logic should enforce constraints independently of AI.

---

# AI Output Sanitization

Never directly render AI output.

Validate

maximum length

allowed HTML

expected JSON schema

permitted actions

language

confidence (if available)

Reject malformed responses.

---

# AI Decision Boundaries

AI may

recommend

summarize

translate

categorize

explain

AI must NOT

authorize users

modify permissions

execute privileged actions

approve security decisions

Business logic remains authoritative.

---

# Logging Principles

Security-relevant events should be logged.

Examples

authentication failures

authorization failures

invalid requests

rate limit violations

unexpected AI outputs

API failures

Logs should support investigation without exposing sensitive data.

---

# Sensitive Logging Policy

Never log

passwords

tokens

cookies

JWTs

API keys

personal identifiers

payment information

full AI prompts containing user secrets

Logs should contain only operational information.

---

# Security Monitoring

Monitor

failed logins

suspicious request rates

unexpected API errors

AI service failures

permission violations

Prompt injection attempts

Monitoring enables rapid detection of attacks.

---

# Dependency Security

Every dependency increases attack surface.

Before adding a package ask

Can native JavaScript solve this?

Can React solve this?

Can TypeScript solve this?

Can an existing dependency solve this?

Install only trusted, actively maintained libraries.

---

# Dependency Updates

Regularly review

security advisories

deprecated packages

critical vulnerabilities

unused dependencies

Remove unused packages immediately.

Fewer dependencies reduce long-term security risk.

---

# Secure Defaults

Every feature should default to the safest behavior.

Examples

deny by default

minimum permissions

minimum data exposure

minimum AI context

minimum retained information

Opt-in is safer than opt-out.

---

# Privacy by Design

Collect only necessary information.

Store only necessary information.

Transmit only necessary information.

Retain only necessary information.

Delete unnecessary information.

Data minimization reduces both privacy and security risks.

---

# Security Headers

Every production deployment should include secure HTTP headers.

Recommended headers include

Content-Security-Policy

Strict-Transport-Security

X-Content-Type-Options

Referrer-Policy

Permissions-Policy

X-Frame-Options

These reduce common browser-based attack vectors.

---

# Content Security Policy (CSP)

Restrict where resources can be loaded from.

Allow only trusted domains.

Avoid

unsafe-inline

unsafe-eval

whenever possible.

A strict CSP significantly reduces XSS risk.

---

# HTTPS Everywhere

All communication should occur over HTTPS.

Never allow

AI requests

authentication

API communication

resource downloads

over unsecured HTTP.

Redirect HTTP traffic to HTTPS.

---

# Cookie Security

If cookies are used, configure them securely.

Cookies should be

HttpOnly

Secure

SameSite=Lax or Strict

Avoid storing sensitive information in readable cookies.

---

# Browser Storage Policy

Do not store

API Keys

JWT secrets

OAuth tokens

Passwords

Sensitive user information

inside

localStorage

sessionStorage

IndexedDB

unless absolutely required and encrypted.

---

# CORS Policy

Allow only trusted origins.

Avoid

Access-Control-Allow-Origin: *

Restrict

methods

headers

origins

credentials

to only what is necessary.

---

# Data Exposure Policy

Every API response should expose only required fields.

Bad

User object containing

email

phone

role

permissions

internal IDs

Good

Only expose the fields required by the current screen.

Practice least-data exposure.

---

# Secure Configuration

Configuration files should never contain

credentials

tokens

private URLs

development secrets

Store sensitive configuration outside source control.

---

# AI Model Security

Treat the AI model as an external service.

Never assume it is

always available

always correct

always compliant

Always validate outputs before using them.

---

# Third-Party API Security

Before integrating any external API verify

official documentation

authentication method

rate limits

privacy policy

security reputation

Prefer official Google services whenever possible for this project.

---

# Dependency Audit

Before every release verify

No deprecated packages

No known critical CVEs

No abandoned libraries

No unnecessary packages

Run dependency audits regularly.

---

# Secure Code Review Checklist

Every pull request must answer YES to all of the following.

Authentication

□ Identity verified.

□ Unauthorized access impossible.

Authorization

□ Permissions validated.

□ Frontend restrictions not trusted.

Validation

□ All inputs validated.

□ AI outputs validated.

□ API responses validated.

Secrets

□ No secrets committed.

□ Environment variables used correctly.

Errors

□ Internal information hidden.

□ Safe user-facing messages.

Dependencies

□ Trusted packages only.

□ No unnecessary libraries.

Logging

□ Sensitive data never logged.

□ Security events recorded.

Privacy

□ Data minimized.

□ Sensitive information protected.

Infrastructure

□ HTTPS enforced.

□ Secure headers configured.

□ Secure cookies configured.

AI Security

□ Prompt injection considered.

□ Jailbreak attempts mitigated.

□ Output validation implemented.

□ AI never makes privileged decisions.

If any answer is NO,

the implementation is not secure enough.

---

# AI Coding Agent Security Workflow

Every AI coding agent modifying this repository must perform the following sequence.

Step 1

Identify all trust boundaries.

Determine where untrusted input enters the system.

---

Step 2

Validate every input.

Never assume user input, API responses, or AI outputs are safe.

---

Step 3

Minimize exposed information.

Only process and return data required for the current task.

---

Step 4

Review every external dependency.

Avoid introducing packages that increase attack surface.

---

Step 5

Verify failure behavior.

Simulate

invalid input

network failures

AI failures

permission failures

timeout conditions

Ensure the application fails gracefully.

---

Step 6

Perform a security self-audit.

Review this entire document before marking the task complete.

---

# Common Security Anti-Patterns

Never implement the following.

❌ Hardcoded API keys

❌ Hardcoded credentials

❌ Trusting frontend validation

❌ Using `any` for security-sensitive data

❌ Rendering unsanitized HTML

❌ Logging authentication tokens

❌ Returning stack traces to users

❌ Blindly trusting AI-generated content

❌ Skipping schema validation

❌ Unlimited API retries

❌ Unlimited request sizes

❌ Excessive user permissions

❌ Client-side authorization only

❌ Storing secrets in Git

Any occurrence of these patterns should be treated as a high-priority issue.

---

# Security Severity Levels

Critical

Can expose secrets, allow unauthorized access, execute arbitrary actions, or compromise user data.

Must be fixed immediately.

High

Allows abuse of AI services, bypasses validation, weakens authentication, or exposes internal information.

Fix before release.

Medium

Weak validation, poor logging, excessive permissions, or minor information leakage.

Fix during development.

Low

Minor inconsistencies, missing headers, incomplete documentation, or low-risk improvements.

Track and resolve when practical.

---

# Definition of Done — Security

A feature is considered secure only when:

- Every external input is validated.
- Every AI response is validated before use.
- Authentication and authorization are correctly enforced.
- No secrets are exposed in code, logs, or responses.
- Error messages reveal no internal implementation details.
- Data collection follows the principle of least privilege.
- External dependencies are justified and trusted.
- Browser and API security best practices are applied.
- The feature passes the complete security review checklist.
- The implementation follows secure-by-default principles.

Working functionality is **not** sufficient.

A feature is complete only when it is also resilient against misuse, abuse, and common attack vectors.

---

# Security North Star

The objective is not merely to prevent known attacks.

The objective is to build a repository where secure engineering practices are visible throughout the codebase.

Judges reviewing the project should conclude:

"This team designed security into the application from the beginning rather than treating it as an afterthought."

Every commit should move the repository closer to that goal.