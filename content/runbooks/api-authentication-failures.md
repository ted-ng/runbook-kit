---
slug: api-authentication-failures
title: Partner API authentication failures
summary: Diagnose expired credentials, revoked access, and clock-related token rejection.
category: Integrations
tags: [api, authentication, tokens]
owner:
  name: Avery Davis
  team: Identity Engineering
severity: high
escalation: [Support Engineer, Identity Engineering]
lastReviewed: 2026-05-30
reviewIntervalDays: 60
version: 2
status: current
related: [webhook-deliveries-delayed]
---

## Overview

Identify whether partner API calls fail because of expired credentials, revoked scopes, or clock skew.

## Impact

- Synchronization stops for the affected integration.
- New clinic changes remain queued.

## When to use

Use when API responses return 401 or 403 and network connectivity remains healthy.

## Procedure

1. Confirm the status code and credential identifier without exposing the secret.
2. Compare token issue time, expiry, scopes, and service clock.
3. Rotate or reauthorize through the approved credential workflow.

## Verification

- [ ] A read-only API request succeeds.
- [ ] Queued synchronization resumes.
- [ ] Logs contain no credential material.

## Escalation

Escalate to Identity Engineering when rotation fails or multiple tenants are affected.

## Customer communication

Customer update: The integration authorization needs to be refreshed. We will confirm once synchronization resumes.
