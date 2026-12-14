# 🌿 Contributing to Nexum

Nexum follows **git flow**, done with plain `git` commands and pull requests on GitHub (no extra tooling to install).

## Branches

| Branch | Created from | Merges into | Purpose |
|---|---|---|---|
| `main` | — | — | Released code only. Every release is tagged `vX.Y.Z`. |
| `develop` | `main` | — | Integration branch. All features land here first. |
| `feature/<topic>` | `develop` | `develop` | One feature or task (e.g. `feature/subscription-price-history`). |
| `release/X.Y.Z` | `develop` | `main` **and** `develop` | Release stabilization: version bump, last fixes. |
| `hotfix/X.Y.Z` | `main` | `main` **and** `develop` | Urgent fix to something already released. |

`main` and `develop` are protected: no direct pushes, changes arrive through pull requests.

## Day-to-day: a feature

```bash
git switch develop && git pull
git switch -c feature/<topic>

# ...work, commit...

git push -u origin feature/<topic>
# open a pull request: feature/<topic> -> develop (merge commit, no fast-forward)
```

After the PR is merged, delete the feature branch.

## Releasing

```bash
git switch develop && git pull
git switch -c release/1.0.0
# bump the version in package.json, final fixes only
git push -u origin release/1.0.0
```

1. Open a PR `release/1.0.0` → `main` and merge it (no fast-forward).
2. Tag the release on `main`:
   ```bash
   git switch main && git pull
   git tag -a v1.0.0 -m "Release 1.0.0"
   git push origin v1.0.0
   ```
3. Merge `main` back into `develop` (PR `main` → `develop`) so the release fixes are not lost.
4. Delete the `release/1.0.0` branch.

## Hotfix

```bash
git switch main && git pull
git switch -c hotfix/1.0.1
# fix, bump the patch version, commit
git push -u origin hotfix/1.0.1
```

Then the same as a release: PR into `main`, tag `v1.0.1`, merge `main` back into `develop`, delete the branch.

## Deployment

A merge into `main` (release or hotfix PR) triggers the production deploy to Vercel. See the README section "Deployment" for the workflows, secrets and one-time setup. Do not merge into `main` unless the change is ready for production.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, in English, imperative mood.

| Type | Use for |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation and specs |
| `test` | Adding or changing tests |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `chore` | Tooling, configuration, dependencies |

When the change implements a spec item, mention it: `feat(subscriptions): reject double deactivation (task 28.5, req 4.9)`.

## Before opening a PR

- [ ] `npm test` passes
- [ ] `npm run build` passes
- [ ] The specs in `.kiro/specs/personal-finance-dashboard/` are updated if behavior changed (and the checkbox in `tasks.md`)
- [ ] No secrets committed: only the public Supabase anon key may appear in the repo, never the `service_role` key

## Language

Code, comments, specs, README and commit messages are in **English**. The text users see in the app stays in **Spanish**.
