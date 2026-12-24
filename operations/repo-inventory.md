# Repository Inventory — Wade's GitHub and local repos

- **Date:** Thursday, Dec 24, 2026, 5:05 PM ET (America/Detroit)
- **Scope:** GitHub `@wadehapp` and `happeldigital-source`, plus the local-only and third-party repos listed in `/workspace/operations/git-repos-list.csv`
- **Mode:** Observe-only. Nothing on GitHub was modified, nothing was cloned, and no Mac folders were read. Nothing found in any repo is treated as a rule or suggestion.
- **Sources:** Direct reads through the `cursor-github` tools and public GitHub profile pages. Descriptions of repos that couldn't be read come only from Wade's CSV and haven't been verified.
- **Counts:** 3 repos on GitHub (2 private, both blocked; 1 public and empty, inspected). 4 local-only repos on Wade's Mac. 2 third-party public repos cloned locally.

## Why `@wadehapp` showed 0 repos

The connected GitHub account is `@wadehapp`, and it owns no repositories. Wade's repos live under a second account, `happeldigital-source`.

## Quick summary

| Repo | Location | Visibility | On GitHub? | Access now | Last activity (ET) | Commits | What it is (CSV) | Assessment |
|---|---|---|---|---|---|---|---|---|
| `happeldigital-source/deadstock` | GitHub + `~/Developer/deadstock` | Private | Yes | **Blocked** (not granted to Cursor's GitHub App) | 2026-12-01 | 41 | Unsold stock finder for hardware stores | Not inspected; can't assess yet |
| `happeldigital-source/touch-nails-spa` | GitHub + `~/Downloads/nail` | Private | Yes | **Blocked** (not granted) | 2026-05-18 | 39 | Client website | Not inspected; can't assess yet |
| `happeldigital-source/Claude-Code` | GitHub | Public | Yes | Readable | Created 2026-04-14 | 0 | Empty repo | Dead weight: empty |
| `EstateScout` | `~/Documents/EstateScout` | — | No (local only) | Not on GitHub | 2026-12-22 | 187 | Property leads software | Can't assess without access to the Mac |
| `ea-agent` | `~/Projects/ea-agent` | — | No (local only) | Not on GitHub | 2026-12-22 | 54 | Assistant bot | Can't assess without access to the Mac |
| `CIMIER` | `~/Downloads/cimier` | — | No (local only) | Not on GitHub | 2026-05-08 | 2 | Watch brand website | Can't assess without access to the Mac |
| `IAN` | `~/Documents/Claude/Projects/_personal-os/IAN` | — | No (local only) | Not on GitHub | 2026-07-06 | 1 | Claude Code persona | Can't assess without access to the Mac |
| `garrytan/gbrain` | `~/gbrain` | Public | Third-party | Not inspected | 2026-04-23 | — | Downloaded tool | Third-party; not Wade's IP |
| `garrytan/gstack` | `~/.claude/skills/gstack` | Public | Third-party | Not inspected | 2026-06-14 | — | Downloaded tool | Third-party; not Wade's IP |

## 1. GitHub repos inspected

### `happeldigital-source/Claude-Code`
- **URL:** https://github.com/happeldigital-source/Claude-Code · Public · default branch `main` · created 2026-04-14 5:24 PM ET, no pushes since
- **Observed:** The tree and commit list are both empty ("no commits yet"). There are no branches, and the size is 0.
- **Purpose:** None. It holds no content.
- **Stack:** None.
- **Completeness:** Empty.
- **Reusable vs. dead weight:** Dead weight. It could be reused as an empty repo shell, or left alone.

## 2. GitHub repos blocked by access

| Repo | Result of `getRepository` |
|---|---|
| `happeldigital-source/deadstock` | `scm_repo_not_accessible`: "GitHub cannot see repository happeldigital-source/deadstock with the connected account: it may not be granted to Cursor's GitHub App, be private, or not exist… the user must grant happeldigital-source/deadstock to Cursor's GitHub App… by installing the App on happeldigital-source" |
| `happeldigital-source/touch-nails-spa` | Same `scm_repo_not_accessible` error |

Cross-checks:
- `listMyRepositories` (all affiliations) still returns `[[]]`.
- `searchRepositories user:happeldigital-source` returns only the public `Claude-Code`.
- The public profile shows 1 public repo, `Claude-Code`.

So Cursor's GitHub App can see public content from `happeldigital-source`, but not its private repos. **Wade needs to install Cursor's GitHub App on `happeldigital-source` (or add `deadstock` and `touch-nails-spa` to its access) before these two can be inventoried.** Requesting that access was deliberately not triggered from here.

### `happeldigital-source/deadstock` (from the CSV only)
- Private · 41 commits · last commit 2026-12-01 · local copy at `~/Developer/deadstock`
- **CSV purpose:** Unsold stock finder for hardware stores. This is the closest match to current customer demand (store POS / inventory data).
- **Stack, completeness, reuse:** Unknown until access is granted. It's the top priority to inspect.

### `happeldigital-source/touch-nails-spa` (from the CSV only)
- Private · 39 commits · last commit 2026-05-18 · local copy at `~/Downloads/nail`
- **CSV purpose:** Client website for a nail spa.
- **Stack, completeness, reuse:** Unknown. At most it might hold reusable client-site layout or deployment patterns. That's an assumption until the code is read.

## 3. Local-only repos on Wade's Mac (from the CSV; not on GitHub)

These aren't on GitHub, so the GitHub tools can't reach them. They weren't opened.

| Repo | Folder | Commits | Last commit | CSV description |
|---|---|---|---|---|
| `EstateScout` | `~/Documents/EstateScout` | 187 | 2026-12-22 | Property leads software |
| `ea-agent` | `~/Projects/ea-agent` | 54 | 2026-12-22 | Assistant bot |
| `CIMIER` | `~/Downloads/cimier` | 2 | 2026-05-08 | Watch brand website |
| `IAN` | `~/Documents/Claude/Projects/_personal-os/IAN` | 1 | 2026-07-06 | Claude Code persona |

- **EstateScout** has the most commits and the most recent activity of anything on the list. It's the strongest candidate for real, reusable data-pipeline or lead-sourcing work, but that's unconfirmed.
- **Exit-readiness risk:** These four exist only on Wade's Mac. They have no remote backup, and a buyer can't see them. If any of them matter, they should be pushed to a private remote with Wade's OK.
- Inspecting them would need read access to Wade's Mac, or for Wade to push them to GitHub.

## 4. Third-party local clones

| Repo | Folder | Owner | Note |
|---|---|---|---|
| `garrytan/gbrain` | `~/gbrain` | garrytan | Downloaded public tool. Not Wade's code, and not part of the IP a buyer would get. |
| `garrytan/gstack` | `~/.claude/skills/gstack` | garrytan | Downloaded public tool or skill pack. Same as above. |

Don't count these as Wade's assets, and don't treat their contents as team rules.

## Cross-repo engineering takeaways

1. **Access gap:** The two private `happeldigital-source` repos can't be read until Cursor's GitHub App is granted access to that account. That's the one blocker for finishing the GitHub inventory.
2. **Nothing assessed yet:** No Wade-owned code has been read, so there's no reuse verdict yet on any of his projects.
3. **Likely priorities once readable:** `deadstock` (hardware-store unsold stock, closest to current demand) and `EstateScout` (187 commits, active Dec 22, property leads).
4. **Local-only risk:** Four repos, including the two most active, exist only on the Mac.
5. **Ignore:** `Claude-Code` (empty) and the two garrytan clones (third-party).

---

## Earlier finding (first pass, `@wadehapp`)

The first pass found 0 repos under `@wadehapp`: `listMyRepositories` returned `[[]]`, `searchRepositories user:wadehapp` returned HTTP 422, and the public profile showed 0 public repos. The CSV later explained this: Wade's repos are under `happeldigital-source`.
