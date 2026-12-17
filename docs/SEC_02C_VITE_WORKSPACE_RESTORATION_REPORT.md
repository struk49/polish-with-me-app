# SEC-02C | Vite security and workspace restoration

17 December 2026 • Local release candidate • Publication pending approval

## Scope and provenance

The fetched origin/main matched deployed merge 5a720523587d1bd15d506c7407ac1c5b1534edb8. Branch codex/pwm-sec02c-vite-workspace-restoration was created directly from it in a separate worktree. The original remediation copies and SEC-02B assessment and production evidence were left in place. No API or mobile source changes. No push, merge, deployment or store release.

- pnpm-workspace.yaml pins Vite 7.3.8 instead of the range ^7.3.2 that resolved 7.3.3. Restores Windows x64 optional dependencies for esbuild 0.27.3, Rollup 4.60.3, Tailwind Oxide 4.3.0 and Lightning CSS 1.32.0 at their existing parent versions. These support native execution and CSS processing on Windows. Linux resolution was preserved.
- pnpm-lock.yaml records the pin, Vite peer references and four native packages only. Two registry notices for unchanged Sentry CLI and glob 13 were excluded. The original glob 7 notice remains. Frozen installation with pnpm 11.27.0 passed again after metadata cleanup without changing the lockfile.
- artifacts/mockup-sandbox/vite.config.ts binds both dev and preview to 127.0.0.1, removes unrestricted hosts and preserves strict filesystem checks. Avoid CLI host overrides or extra allowed-host environment settings.
- artifacts/mockup-sandbox/tsconfig.json retains the source alias and maps react and react/* to the sandbox's installed React declarations. This resolves mismatched callback ref cleanup types in calendar.tsx and spinner.tsx. The compiler file list showed only @types/react 19.2.14 in the sandbox and 19.1.17 in mobile. Both typecheck independently. No changes to runtime React, component behaviour, compiler strictness, casts, error suppression or workspace overrides for React. Recheck the mappings on future React upgrades.
- docs/SEC_02C_VITE_WORKSPACE_RESTORATION_REPORT.md records the verification and remaining limits.

## Regression evidence

| Local check | Result |
|---|---|
| Frozen install | Passed across nine workspace projects |
| Existing application tests | 54/54 mobile and 17/17 API |
| Workspace typecheck | Passed library project builds and API, scripts, mobile and sandbox checks |
| Production builds | Standalone API and sandbox passed. Full pnpm run build exited 0, including Expo static JS for iOS and Android |
| Parser smoke test | Passed again after cleanup. Gzip JSON and forms 415, malformed JSON 400, oversized JSON 413, generic error checks, mock tutor, throttling 429, privacy and health 200 |
| Active dependencies | All three checked Vite paths 7.3.8. Both parser paths 2.4.0. Express 5.2.1 resolves 2.4.0 and API bundle contains only that parser version |
| Network checks | Dev and preview each listened only on 127.0.0.1:58321. HTTP 200 locally and 403 for an unlisted Host. Both closed |
| Scope | Review limited to the five files above. No generated build outputs included |

The full build used offline Expo settings, a synthetic local domain and a temporary loopback guard for Metro. Vite listener tests ran separately without that guard. The first Vite assertion expected an empty resolved host list. Vite adds loopback entries, so the final test allowed only loopback entries and checked HTTP rejection. Metro's child remained on loopback after the build. It was identified and stopped. Follow-up checks found no project test processes or listeners on 8081 or 58321.

**Mobile verification limit.** Expo warned about unresolved manifest assets for both platforms. Both bundles and launch URLs were generated and 49 assets copied, but the manifest asset lists were empty. No device rendering or font/icon verification was performed. Investigate before distributing static mobile output. No AAB was built. The full build and 71 test results preceded the metadata-only cleanup. Dependency versions, source and scripts did not change. Frozen install, active dependency verification, parser smoke test and audit were repeated afterward.

## Security checks

The [official Vite advisory](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7) covers 7.0.0 through 7.3.7. The public npm version query returned 7.3.8 as latest 7.x. The [later advisory](https://github.com/vitejs/vite/security/advisories/GHSA-qppr-rxr4-jjq2) concerns 8.4.0-beta.1 only. The [parser fix](https://github.com/advisories/GHSA-27r3-jxmh-p828) and both inflate false settings remain unchanged.

| pnpm audit snapshot | Critical | High | Moderate | Low | Total |
|---|---:|---:|---:|---:|---:|
| SEC-02 before the emergency parser patch | 15 | 107 | 52 | 16 | 190 |
| SEC-02B local after parser patch | 15 | 106 | 52 | 15 | 188 |
| Fresh deployed main workspace | 15 | 107 | 57 | 16 | 195 |
| Final SEC-02C | 15 | 106 | 52 | 15 | 188 |

Main had 165 distinct GHSA IDs. Final had 158 and 196 advisory/package/version combinations, matching the SEC-02B snapshot. Seven Vite combinations disappeared and none were added. No Vite or body-parser advisory in the final audit. The principal Vite advisory was absent even in the baseline feed, so the fixed version was verified separately. These are workspace counts, not proven live vulnerabilities. Continue the SEC-02B plan for Express proxy-addr and qs, Orval generation, Expo tooling and untrusted build inputs. No automatic fixes applied.

## Publication recommendation

After approval, fetch main again and compare the base, publish only the dedicated branch and open a draft PR against main. Verify the five-file diff and repeat frozen CI checks, including Linux native resolution. Obtain separate merge approval. No production API deployment or Android release is required solely for these tooling changes. Keep older Vite checkouts stopped.
