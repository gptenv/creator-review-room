# Creator Review Room

An MCP toolbox for creators, editors, and small agencies to keep version notes, client feedback, revisions, captions, and approvals in one structured workflow. It addresses the operational gap around timestamped review and clear next steps; it does not replace a video player or host media.

## Tools

- `create_review_record`: make a lightweight review record for an asset version.
- `compare_asset_versions`: compare supplied filenames, SHA-256 values, durations and notes.
- `normalize_timestamp_feedback`: sort and group feedback by timestamp, priority and category.
- `map_feedback_to_vtt`: attach subtitle context to comments using supplied WebVTT.
- `compare_caption_versions`: find added, removed and changed subtitle cues.
- `build_revision_queue`: prioritize editor work and create timecoded instructions.
- `transition_approval`: validate a status change and produce an audit event.
- `check_usage_rights`: check declared platform and date windows for asset usage.
- `build_client_handoff`: package revision notes and client instructions.
- `create_full_review_pack`: paid full review pack through the API.

All free tools process user-supplied text and metadata in memory. Binary video and audio files are not accepted or retained. Hash comparisons only prove equality of supplied hashes; the service never computes hashes over media it has not received. Revision recommendations need human review.

## Pricing

Try the MCP tools on short lists for free. A full `/v1/review-pack` report costs 0.05 USDC on Base via x402. Optional Stripe Checkout is coded for US$0.05 but is unavailable until `STRIPE_SECRET_KEY` is configured. Manual EVM, Bitcoin, Interac and PayPal destinations appear at `/payments`; sending one does not automatically grant API access.

## Development

```sh
npm ci
npm test
npm run build
npm run dev
```

MIT licensed. See [LICENSE](LICENSE).
