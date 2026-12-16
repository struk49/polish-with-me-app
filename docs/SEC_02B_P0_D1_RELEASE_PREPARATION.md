# SEC-02B-P0-D1 | Production security release preparation

16 December 2026 • Local candidate only • Publication and deployment require approval

## Production baseline

The verified origin is [struk49/polish-with-me-app](https://github.com/struk49/polish-with-me-app). A fetch of main without merging returned 2562a3871220f95cdac4b0db466f03253f6e0a0f (Improve RevenueCat billing diagnostics). Local main, origin/main and the tip of codex/pwm-vite-security-patch matched. The release branch codex/pwm-p0-d1-release starts directly at that commit in a separate checkout. Identify the candidate by the commit adding this file.

The owner confirmed that Render service polish-with-me-app runs application revision 2562a38 from main, successfully deployed 12 November 2026 at 10:29 AM, with a maintenance deployment 12 December at 3:37 PM. Times as displayed. Auto-deploy and PR previews are off.

| Evidence | Express | body-parser |
|---|---|---|
| Deployed commit lockfile, Express dependency edge | 5.2.1 | 2.2.2 |
| Live service binary | Unverified | Unverified |
| Local candidate lock, Express resolution and API bundle | 5.2.1 | 2.4.0 |

The frozen build at the deployed revision is expected to contain the affected parser. Maintenance history does not establish a dependency change. Treat the service as potentially exposed until the running artifact is verified. No live service was contacted. See [CVE-2026-111181](https://github.com/advisories/GHSA-27r3-jxmh-p828).

## Candidate against 2562a38

- pnpm-workspace.yaml adds only the Express 5.2.1 override for body-parser 2.4.0.
- pnpm-lock.yaml replaces the affected parser edge and adds required supporting resolutions for content-type, iconv-lite, qs, side-channel and type-is. No unrelated upgrades.
- artifacts/api-server/src/app.ts disables JSON and URL-encoded request inflation, retains the 16 KB JSON limit and adds a generic 415 response. Existing controls and process exit handling remain intact.
- artifacts/api-server/tests/parser-smoke.mjs tests the built API with synthetic input, ephemeral loopback and mocked upstream calls.
- docs/SEC_02B_P0_D1_RELEASE_PREPARATION.md records release evidence.

The SEC-02 Vite catalog, peer resolution, Windows native packages and loopback config edits remain in the original working tree along with the earlier reports. They are excluded here. This branch retains main's vulnerable Vite 7.3.3 development tool. Never launch its sandbox. No Vite server was started. Use only the filtered API release commands. No secondary edits, generated assets, local environment files or credentials belong in this commit.

## Verification

The checked-in render.yaml at both revisions specifies the following commands. Confirm dashboard overrides before deployment since these fields were not independently verified live.

- Build with `pnpm install --frozen-lockfile && pnpm --filter @workspace/api-server build`.
- Start with `pnpm --filter @workspace/api-server start`.

Both build steps passed in sequence with pnpm 11.27.0 on Windows. An initial clean install and repeat frozen install succeeded. The available Node version was 24.22.1 versus the repository pin 24.21.0. Used pnpm -C to select the checkout and ESBUILD_BINARY_PATH for an existing matching 0.27.3 Windows executable because main excludes the Windows binary. No override was committed. Render Linux still requires confirmation from its build logs.

API build passed independently of TypeScript declarations. Clean API typechecking initially lacked generated api-zod declarations. Running pnpm run typecheck:libs resolved this prerequisite. Both API and mobile tsc --noEmit checks passed. Existing tests passed 17/17 API and 54/54 mobile. The built bundle contained only body-parser@2.4.0 paths. Express-relative resolution returned 2.4.0.

The built API smoke test passed JSON and form gzip rejection (415), malformed JSON (400), oversized JSON (413), generic errors, successful mocked tutor reply, throttling (429), privacy page and health after errors. The start command passed with a temporary test preload restricting binding to loopback and disabling outbound fetch. GET /api/healthz returned 200 and status ok in 16 ms. The server stopped. This unauthenticated, local-only computation is suitable for [Render HTTP readiness](https://render.com/docs/health-checks) but does not validate provider availability. Render accepts 2xx or 3xx within five seconds. A blank dashboard path may mean TCP-only checks despite the blueprint path.

## Publication and operations checklist

1. Resolve the reported Render payment warning and verify service eligibility with the owner before relying on a rollout. Check active SHA, dashboard commands, health path, logs for exits, service settings and baseline error rates. Verify the serving bundle through private artifact inspection if available. A local dependency query alone cannot verify a past build.
2. After explicit GitHub approval, fetch main again. If it moved, reassess the delta and rerun verification. Otherwise push only codex/pwm-p0-d1-release to its same-named remote branch and open a draft PR against main. Confirm five files, review checks and obtain merge approval. Record the resulting main SHA and compare its tree to the reviewed candidate.
3. Obtain separate production approval. Keep auto-deploy off. Confirm or separately authorise setting /api/healthz in Render. Manually deploy the reviewed main SHA using [Deploy a specific commit](https://render.com/docs/deploys). Verify frozen install and bundle evidence for 2.4.0 and the deployed SHA. No new environment variables, mobile binary, billing code or model changes are required.
4. Verify health and privacy with ordinary GETs only. Monitor latency, 415, 5xx and restarts during cutover and normal traffic. If the build fails the previous service may still be exposed. Do not roll back publicly to 2562a38. Use a verified patched build, roll forward, or obtain approval to restrict all ingress or suspend service pending remediation.

No publication, production setting change or deployment was performed. Wider dependency assessment remains paused.
