---
slug: legacy-export-timeout
title: Legacy data export times out
summary: Investigate large export jobs, slow storage reads, and safe retry preparation.
category: Data
tags: [exports, storage, timeout]
owner:
  name: Taylor Kim
  team: Data Operations
severity: medium
escalation: [Support Engineer, Data Operations]
lastReviewed: 2025-11-15
reviewIntervalDays: 90
version: 1
status: current
related: [sync-backlog-growing]
---

## Overview

Review export size, storage latency, and retry history before restarting a legacy export.

## Impact

- Clinic administrators cannot retrieve a requested archive.
- Repeated retries may create avoidable storage load.

## When to use

Use when an export reaches the request timeout without producing a downloadable archive.

## Procedure

1. Confirm export scope and the last successful checkpoint.
2. Compare record count and storage-read duration.
3. Retry once with the approved segmented export path.

## Verification

- [ ] Archive checksum is recorded.
- [ ] Download link opens.
- [ ] Duplicate export jobs are cancelled.

## Escalation

Escalate to Data Operations if segmented export also times out.

## Customer communication

Customer update: The export is taking longer than expected. We are preparing a segmented archive and will provide a fresh link.
