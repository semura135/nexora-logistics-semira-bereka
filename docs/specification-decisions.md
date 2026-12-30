# Version 1.1 Specification Decisions

This note records how the Version 1.1 requirements apply to the current
implementation. Requirements stated in Sections 1–32 remain requirements;
Section 33 does not suspend or override them. The written-approval gate is
stated in Sections 5, 25, 32, and 34. This repository does not establish
whether that separate supervisor approval was received.

## Explicit Version 1.1 requirements

- FR-01–FR-18, NFR-01–NFR-09, BR-01–BR-26, the API contracts, database
  constraints, workflows, permissions, and UI expectations are specified
  requirements for this review.
- Sections 16, 19, and 23 explicitly define the permission split and shipment
  lifecycle. Section 33 asks whether these proposals are acceptable; it does
  not authorize implementing a conflicting behavior.
- Sections 16.1 and 17.6 explicitly make cancellation notes optional.
- BR-23 excludes reassignment from this MVP and requires closed assignments
  to be preserved. Reassignment is not implemented.
- BR-24 explicitly requires capacity validation when both values are present
  and says to skip the check if either value is absent.
- Section 27.1 defines proposed acceptance targets. They are treated as the
  audit targets requested by the user, but performance measurements remain
  unverified.
- The MVP excludes live GPS/maps, route optimization, online payments,
  notifications, advanced analytics, multi-branch management, mobile apps,
  and third-party telematics.

## Explicit requirements and current behavior

| Topic | Current code behavior | Status |
|---|---|---|
| Admin / Logistics Staff permissions | Admin manages users, drivers, and vehicles; both Admin and Staff manage shipments; Staff alone assigns shipments. | Matches Sections 16 and 23. Section 33.1 does not suspend these requirements. |
| Shipment lifecycle | Uses pending → assigned → picked_up → in_transit → delivered/failed; pending or assigned shipments may be cancelled. | Matches Sections 16 and 19. Section 33.2 does not suspend these requirements. |
| Shipment edits | PUT permits sender/receiver names and phones, origin, destination, description, and weight; it does not permit status, tracking number, or creator changes. | The prohibited fields are explicit in Section 16. The exact editable field/status cutoff remains open under §33.5; current editable fields are an implementation assumption. |
| Cancellation note | The API accepts an optional note and records it in cancellation history when provided. | Matches Sections 16.1 and 17.6; §33.6 does not override the explicit optional-note contract. |
| Acceptance / performance | Login/tracking limits and workflow checks have runtime evidence; load targets have not been measured. | AC-01–AC-12 are audit targets; performance procedure and response-time targets remain NOT VERIFIED. |
| Reassignment | No reassignment endpoint or flow exists; closed assignment records are preserved. | Matches BR-23. §33.8 concerns post-MVP scope only. |
| Capacity validation | Assignment rejects with 409 when both shipment weight and vehicle capacity exist and capacity is insufficient; validation is inside the transaction. If either value is absent, this check is skipped. | Matches BR-24. Section 33.9 does not suspend the stated rule. |
| “Active shipments” metric | Dashboard counts pending, assigned, picked_up, and in_transit shipments as active. | The document requires an Active count but does not enumerate its membership; this membership is an implementation assumption. |
| Deployment / submission | Uses a modular monolith, environment-based configuration, and process-local rate-limit state. | Required deployment environment/topology is not specified; multi-instance rate-limit behavior is deployment-dependent. |

## Section 33 items not specified elsewhere

1. **§33.3 — Additional scope:** Whether further mandatory requirements exist
   beyond the stated MVP cannot be determined from the repository.
2. **§33.4 — Deployment:** A required deployment or submission environment and
   topology are not specified.
3. **§33.5 — Shipment edits:** The API explicitly forbids changing status,
   tracking number, or creator; permitted fields and any status cutoff beyond
   that are not fully specified.
4. **§33.7 — Acceptance target approval:** The document provides measurable
   targets, which this audit treats as expected. Whether a supervisor later
   revises them is external; required measurements are still outstanding.
5. **§33.8 — Post-MVP:** Whether reassignment should be considered after the
   MVP is open; it remains excluded from the current implementation.
6. **Active shipment membership:** The document requires the aggregate but
   does not define its status membership; current code counts all nonterminal
   statuses.

Items §33.1, §33.2, §33.6, and §33.9 have explicit corresponding requirements
elsewhere and are implemented according to those requirements here.
