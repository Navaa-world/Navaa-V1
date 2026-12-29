# NAVAA Referral Indexer

Read-only Polygon event indexer for NAVAA staking referrals. It does not sign transactions or modify contracts.

## Required setup
1. Create a Cloudflare D1 database named `navaa-referrals`.
2. Replace `database_id` in `wrangler.toml` with the actual D1 database ID.
3. Apply schema: `npx wrangler d1 execute navaa-referrals --remote --file=./migrations/0001_schema.sql`.
4. **Before deployment, verify and replace `TOPIC_STAKED` and `TOPIC_WITHDRAWN` in `src/index.js` with keccak256 event signature hashes derived from the exact deployed contract ABI.** Placeholder constants intentionally prevent accidental indexing with an unverified topic.
5. Deploy with `npx wrangler deploy`. Optionally set `POLYGON_RPC_URL` to a reliable Polygon RPC URL using `npx wrangler secret put POLYGON_RPC_URL`.
6. Run the scheduled job once and inspect `/health`. Backfill is paginated and processes one page per cron tick; incremental sync begins only after backfill completes.

## API
`GET /api/referrals?wallet=0x...` returns direct first-stake records, raw token-unit totals for generated rewards, gross claimed, net received, and withdrawal fees. The frontend must still read `referralBalance(wallet)` from the staking contract for the live available balance.

## Important accounting rules
- Direct referral rows are derived from `Staked` events where `referrer == connected wallet` and `referralReward > 0`.
- Per-wallet row uses the earliest eligible rewarded stake event.
- Lifetime generated sums all eligible referral reward events (not only first row).
- Claimed gross, net received, and fee are separate values from `ReferralWithdrawn`.
- Available reward remains an on-chain `referralBalance(wallet)` read.
- D1 stores raw integer token units as decimal strings to avoid precision loss.

## Operational notes
- This Worker is read-only for users; indexing runs on a Cloudflare Cron Trigger.
- Restrict CORS to the deployed GitHub Pages origin.
- Do not expose private keys. No wallet signatures are required for read-only history.
- Backfill progress and last indexed block are in `indexer_state`.
- Before production, test event topics, backfill completion, pagination, duplicate idempotency, and API totals against PolygonScan/contract reads.
