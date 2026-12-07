---
name: creator-review-workflow
description: Use when organizing video versions, timestamped client feedback, subtitle revisions, usage windows, approval state, or editor handoffs.
---

# Creator review workflow

Use Creator Review Room tools to turn scattered review notes into a clear editor queue and client handoff. The service handles supplied metadata and text; it does not upload, host, view, or analyze video bytes.

## Suggested sequence

1. Create a review record with the project, asset, version, reviewer, and due date.
2. Compare two or more versions using supplied filenames, hashes, durations, and notes. State that this is metadata comparison, not visual inspection.
3. Normalize timestamp comments. Preserve the author's meaning; do not silently rewrite feedback.
4. If VTT subtitles are supplied, map comments to nearby cue text and compare subtitle versions for changed, added, or removed cues.
5. Build the prioritized revision queue. Keep urgent safety/legal/caption corrections visible and flag ambiguous or conflicting instructions for human resolution.
6. Check any supplied usage windows against the intended publish date. Treat missing evidence as unknown, not as permission.
7. Validate approval transitions and draft a client handoff containing the asset/version, queue, status, due date, and next steps.

Free tools work on concise inputs. The full review pack is available through the paid x402 REST endpoint at `/v1/review-pack` for 0.05 USDC on Base. The MCP tool reports the payment URL; plain MCP invocation does not make a payment. Manual payment destinations do not automatically unlock the endpoint. Stripe checkout is unavailable until the service operator configures credentials and a fulfillment flow.
