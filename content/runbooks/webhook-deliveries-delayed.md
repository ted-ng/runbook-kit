---
slug: webhook-deliveries-delayed
title: Webhook deliveries are delayed
summary: Diagnose growing webhook queue age, downstream latency, and delayed clinic event delivery.
category: Integrations
tags: [webhooks, queue, latency]
owner:
  name: Jordan Smith
  team: Integrations On-Call
severity: high
escalation: [Support Engineer, Integrations On-Call, Director of Engineering]
lastReviewed: 2026-05-20
reviewIntervalDays: 60
version: 4
status: current
related: [api-authentication-failures, sync-backlog-growing]
---

## Overview

Use this runbook when clinic events are accepted but delivered later than expected. The investigation separates receiver latency, retry pressure, and queue saturation.

## Impact

- Appointment, invoice, and reminder updates may arrive late.
- Clinic staff may see stale data in connected systems.

## When to use

Use when queue age exceeds five minutes, delivery latency rises across destinations, or retry volume grows without a matching traffic increase.

## Procedure

1. Confirm the delay in queue age and delivery-latency telemetry.
2. Segment affected events by clinic, destination, and response class.
3. Inspect receiver latency, timeout rates, and retry-after headers.
4. Pause only low-priority destinations when backlog age continues to rise.
5. Replay a small verified sample and monitor for fifteen minutes.

## Verification

- [ ] Queue age decreases for three consecutive samples.
- [ ] Successful delivery rate returns above 98%.
- [ ] A replayed event reaches the destination exactly once.

## Escalation

Escalate to Integrations On-Call when the backlog is regional or any clinic exceeds thirty minutes of queue age. Escalate to the Director of Engineering if no owner responds within thirty minutes.

## Customer communication

Customer update: We identified delayed delivery of integration events. No clinic records were lost, and we are monitoring the queue as delivery catches up.
