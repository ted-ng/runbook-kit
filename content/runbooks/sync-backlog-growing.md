---
slug: sync-backlog-growing
title: Synchronization backlog is growing
summary: Triage queue growth, worker saturation, poison messages, and clinic-level lag.
category: Platform
tags: [sync, queue, workers]
owner:
  name: Morgan Lee
  team: Platform Operations
severity: high
escalation: [Support Engineer, Platform Operations, Engineering Manager]
lastReviewed: 2026-05-24
reviewIntervalDays: 45
version: 5
status: current
related: [webhook-deliveries-delayed]
---

## Overview

Determine whether synchronization lag comes from traffic growth, unavailable workers, or repeatedly failing messages.

## Impact

- Connected systems display older clinic data.
- Retry traffic may increase downstream load.

## When to use

Use when queue depth and oldest-message age rise together.

## Procedure

1. Compare enqueue and completion rates.
2. Segment backlog by tenant, message type, and retry count.
3. Quarantine confirmed poison messages and restore worker capacity.

## Verification

- [ ] Completion rate exceeds enqueue rate.
- [ ] Oldest-message age declines.
- [ ] Quarantined messages have incident references.

## Escalation

Escalate to Platform Operations, then the Engineering Manager if queue age continues growing.

## Customer communication

Customer update: Some synchronization updates are delayed. Processing is recovering and no records need to be re-entered.
