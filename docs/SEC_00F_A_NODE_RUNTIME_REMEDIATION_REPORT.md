# SEC-00F-A | Polish With Me Node.js runtime remediation

19 December 2026 · Local verification only

## Candidate

- Parent verified against remote main by ls-remote — 3f199013bc646d5fcbea57eb3a30f875ba9f15de.
- Branch codex/pwm-sec00fa-node-runtime-security. The candidate is the single commit adding this report on that parent. Obtain its immutable ID with `git log -1 --format=%H --diff-filter=A -- docs/SEC_00F_A_NODE_RUNTIME_REMEDIATION_REPORT.md` on this branch. Compare against the issued completion report before publication. A commit cannot contain its own final hash.
- Exactly two tracked files, .node-version (24.21.0 to 24.24.0) and docs/SEC_00F_A_NODE_RUNTIME_REMEDIATION_REPORT.md. No changes to dependencies, application source, TypeScript, mobile profiles, billing, models or deployment commands.
- [Node 24.24.0](https://nodejs.org/en/blog/release/v24.24.0) was the latest 24.x security release found in the [release index](https://nodejs.org/dist/index.json). The [December advisory](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases) covers HTTP/2, TLS, PEM processing and HTTP socket handling, including CVE-2026-143941, CVE-2026-143942, CVE-2026-143943 and CVE-2026-143948. 24.21.0 also predates the [October](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) and [November](https://nodejs.org/en/blog/vulnerability/november-2026-security-releases) fixes. Exposure varies by API use and TLS termination.

## Local verification

Windows NVM resolved %LOCALAPPDATA%/Author Software/nvm/installs/v24.24.0/node.exe. Both shell and actual API process reported v24.24.0. Root packageManager selected pnpm 11.27.0 in project scope despite the 11.8.0 outside default. No global change. pnpm-lock.yaml SHA-256 before and after was 7254ECF9672DF6AD5197461459AEC277C08E9630CE8C722F022676B790473C08.

| Gate | Observed result |
|---|---|
| pnpm install --frozen-lockfile | Exit 0 under pnpm 11.27.0 |
| node --test tests/*.test.mjs in each package | Mobile 54/54, API 17/17, zero skipped. Includes RevenueCat lifecycle and billing error checks. No purchases |
| pnpm run typecheck | Passed shared libraries, scripts, API, mobile and sandbox. Sandbox React paths still resolve local types |
| Standalone production builds | API and mockup sandbox both passed |
| API dependency provenance | Express 5.2.1 resolves body-parser 2.4.0. Production index.mjs source map contained only body-parser@2.4.0 |
| node artifacts/api-server/tests/parser-smoke.mjs | Built entry on ephemeral loopback. Compressed JSON and form each 415, malformed JSON 400, oversized JSON 413, sanitized errors, no upstream calls for rejected requests. Valid JSON returned 200 with mocked tutor response, repeat 429. Privacy 200 and health 200 with status ok |
| Vite 7.3.8 | Catalog, lock and active version agree. Dev and preview separately bound 127.0.0.1 port 58321, returned 200 locally and 403 for an unlisted Host. Strict filesystem protection enabled. Both listeners closed |
| Full pnpm run build | Exit 0. Offline Expo generated Android and iOS JavaScript with launch URLs and copied 49 assets. The prior unresolved manifest warning recurred for both, with zero assets in each manifest. Verify icons and fonts on devices before distribution. Sentry organization and project configuration were absent locally |

JSON retains the 16 KB cap. Both parsers retain inflate false. The release changes no controls. A temporary Windows preload initially failed before startup because backslashes were interpreted as escapes. Reruns used a corrected external path. No application workaround was committed. The Vite test harness remained after listener closure. Automatic approval review blocked explicit termination. At final inspection test runner PID 36492 was still present without the test listener. Neither 8081 nor 58321 was listening. Metro had exited. Parser smoke passed again after the full build.

### Comparative dependency audit

Two pnpm 11.27.0 registry audits used unchanged baseline dependency inputs copied before editing the runtime file and the candidate workspace respectively. Both ran under patched Node. This comparison measures package advisories, not Node core fixes. Audit exit 1 in both cases reflects existing findings.

| Snapshot | Critical | High | Moderate | Low | Total | Unique GHSA IDs | Advisory/package/version combinations |
|---|---:|---:|---:|---:|---:|---:|---:|
| Main dependencies | 15 | 106 | 52 | 15 | 188 | 158 | 196 |
| Candidate | 15 | 106 | 52 | 15 | 188 | 158 | 196 |

No combinations added or removed including severity. Neither feed flagged Vite or body-parser. Retain separate SEC-02B triage for production transitives, Expo and build tooling. Audit counts alone do not demonstrate exploitability.

## Render rehearsal and limits

Ran render.yaml build steps sequentially with success required before the next step, then its start command.

```sh
pnpm install --frozen-lockfile && pnpm --filter @workspace/api-server build
pnpm --filter @workspace/api-server start
```

The API ran with production mode, synthetic settings and a temporary external preload restricting the listening socket to 127.0.0.1:58321. The same Node 24.24.0 process answered five consecutive health requests over roughly six seconds with HTTP 200 and status ok. Server close confirmed listening false and command exited 0. This short Windows rehearsal tested controlled closure. Linux signals, Render edge routing, sustained load, real integrations and live service settings remain unverified.

[Render precedence](https://render.com/docs/node-version) is NODE_VERSION, root .node-version, .nvmrc, then package.json engines.node. No competing repository override or GitHub Actions pin was found. Expo development and production independently specify 24.21.0 in artifacts/mobile/eas.json. Preview has no explicit pin. Review EAS image support and patch those profiles separately before the next Android build. No APK, AAB or store release.

## Approval gates

1. Recheck remote main, candidate ID, parent, clean status, two-file diff, lock hash and current Node bulletins. Stop on drift. After publication approval push only the named branch without tags or force. Verify the remote SHA and open a draft PR to main with these results, limitations and rollback steps.
2. Review the exact tree, CI, security checks and scope. Treat missing checks as unavailable. Obtain explicit merge approval. Verify the merged tree against the candidate and record the full merge SHA.
3. Before any deployment, inspect Render service polish-with-me-app in the dashboard. Confirm repository, main, native Node, root directory, exact commands, service availability, billing status, auto-deploy off and current deployed SHA. Inspect only NODE_VERSION in Environment and all linked groups, plus any custom build wrapper. If set to another value, pause for separate configuration approval. Confirm effective pnpm 11.27.0 in build logs. Stop on mismatch.
4. Compare the live SHA to the approved tree. If production still runs 5a720523587d1bd15d506c7407ac1c5b1534edb8, include the intervening SEC-02C changes in deployment review. Record current runtime, settings, health, restart count, latency and errors. Obtain separate deployment approval. Manually deploy the exact reviewed merge commit. Do not select a moving branch tip.
5. Verify build logs, deployed SHA and running service. In Render Shell identify the API PID without printing arguments or environment. On Linux run `readlink -f /proc/$PID/exe` and `/proc/$PID/exe --version` for that PID, expecting v24.24.0. A shell default alone is insufficient. From artifacts/api-server check `node -p "require('module').createRequire(require.resolve('express'))('body-parser/package.json').version"` for 2.4.0 and inspect the deployed bundle map for only that parser. If build metadata is unavailable, obtain matching artifact evidence before sign-off.
6. Require internal and public GET /api/healthz HTTP 200 with status ok and privacy policy 200. Observe sanitized logs for 30 minutes and again after 24 hours for restarts, TLS errors, 5xx, latency, memory and tutor or billing failures. Use passive evidence and approved mocks. No paid calls or purchases.

## Rollback

Halt rollout on startup failure, version drift, failing health, unexpected restarts, sustained latency or 5xx increases, parser regression, authentication or billing failures. Prefer a clean rebuild of known-good SEC-02C application code retaining patched Node 24.24.0 and the verified manager. Confirm Vite 7.3.8, body-parser 2.4.0, disabled inflation and sandbox restrictions before any rollback. Avoid blindly restoring a pre-SEC-02C image. If Node itself causes the failure, prefer another verified patched 24.x release after testing. Returning to 24.21.0 restores known security exposure and requires explicit time-limited incident approval, compensating restrictions and a prompt forward patch. Check persistent overrides and repeat all production checks after recovery.

## Preservation

Both original working copies retained their respective ten status entries and file content fingerprints. Only the isolated release checkout was used for implementation. No publication, merge, deployment, rollback, global runtime edits or production access.
