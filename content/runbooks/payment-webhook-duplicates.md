---
slug: payment-webhook-duplicates
title: Payment webhook creates duplicate invoices
summary: Investigate duplicate billing records caused by repeated payment success delivery.
category: Billing
tags: [payments, webhooks, idempotency]
owner:
  name: Priya Nair
  team: Payments Engineering
severity: critical
escalation: [Support Engineer, Payments Engineering, Finance Operations]
lastReviewed: 2026-05-28
reviewIntervalDays: 45
version: 3
status: current
related: [webhook-deliveries-delayed]
---

## Overview

Use this runbook to identify whether repeated payment events produced more than one invoice.

## Impact

- Clients may see duplicate balances.
- Clinic staff may pause checkout while records are reviewed.

## When to use

Use after a paid invoice reappears or multiple invoices reference the same payment intent.

## Procedure

1. Confirm the payment intent and all matching invoice IDs.
2. Compare webhook event IDs and handler attempts.
3. Preserve the earliest valid invoice and request reviewed repair approval.

## Verification

- [ ] One active invoice remains.
- [ ] Payment total equals active invoice total.
- [ ] The original payment was not changed.

## Escalation

Escalate to Payments Engineering, then Finance Operations when customer balances are affected.

## Customer communication

Customer update: We found a duplicate billing record and are correcting the display without changing the original payment.
