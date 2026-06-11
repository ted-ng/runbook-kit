---
slug: mobile-appointments-missing
title: Appointments are missing in the mobile app
summary: Compare API, timezone, cache, and device synchronization evidence for missing appointments.
category: Appointments
tags: [mobile, appointments, cache]
owner:
  name: Lena Ortiz
  team: Product Support
severity: medium
escalation: [Support Engineer, Product Support]
lastReviewed: 2026-05-18
reviewIntervalDays: 60
version: 2
status: current
related: [sync-backlog-growing]
---

## Overview

Check whether appointments are absent because of filtering, timezone conversion, cache state, or delayed synchronization.

## Impact

- Staff may not see an upcoming appointment on a mobile device.
- Desktop and mobile schedules may temporarily disagree.

## When to use

Use when the appointment exists in the clinic schedule but not in the mobile list.

## Procedure

1. Confirm appointment ID, clinic timezone, and scheduled timestamp.
2. Compare API response with the device filter and cache timestamp.
3. Refresh the affected schedule after verifying server-side presence.

## Verification

- [ ] Appointment appears on mobile.
- [ ] Time matches the clinic timezone.
- [ ] No unrelated cache entries were removed.

## Escalation

Escalate to Product Support when multiple devices reproduce the same API mismatch.

## Customer communication

Customer update: We confirmed the appointment exists and are refreshing the mobile schedule view.
