# Publishing

Releases are built and published by [`.github/workflows/publish.yml`](../.github/workflows/publish.yml)
when a version tag is pushed. Each store is switched on separately with a repository variable, so a
release always produces a GitHub Release with the `.vsix`, even before the store accounts exist.

| Target | Authentication | Switch |
|---|---|---|
| GitHub Release (`.vsix` + notes from CHANGELOG) | `GITHUB_TOKEN` | always on |
| VS Marketplace | Trusted publishing (OIDC), no token | variable `MARKETPLACE_PUBLISH=true` |
| Open VSX | `OVSX_PAT` secret if set, otherwise trusted publishing (OIDC) | variable `OPENVSX_PUBLISH=true` |

Both store jobs run in the GitHub environment `release`; pin that environment in the trusted
publisher settings of both stores.

## Making a release

1. Update `version` in `package.json` and add a `## <version>` section to `CHANGELOG.md`
   (a unit test fails if the section is missing).
2. Commit and push to `main`, wait for CI to pass.
3. Tag and push the tag:

   ```sh
   git tag v0.2.0
   git push origin v0.2.0
   ```

Version rules (Marketplace): `major.minor.patch` only, a published or deleted version number can
never be reused.

## One-time setup

### VS Marketplace

Global Azure DevOps PATs were retired on 2026-12-01, so the first version is uploaded by hand and
later versions are published by the workflow.

1. Sign in at <https://marketplace.visualstudio.com/manage> with a Microsoft account and
   **Create publisher**. The publisher **ID** must be exactly `mamarizayev-mashrab` (the `publisher`
   field in `package.json`); it cannot be changed later.
2. Push the first tag (see above) and download `piksel-icon-theme.vsix` from the GitHub Release.
3. On the manage page: **New extension → Visual Studio Code** → upload the `.vsix`.
   Verification takes a few minutes.
4. On the publisher page open **Trusted Publishing → Create** and fill in:
   - repository owner: `mamarizayev-mashrab`
   - repository: `piksel-icon-theme`
   - workflow file: `publish.yml`
   - environment: `release`
5. In GitHub: **Settings → Secrets and variables → Actions → Variables** → add
   `MARKETPLACE_PUBLISH` = `true`.

### Open VSX (VSCodium, Cursor, Windsurf, ...)

1. Create an Eclipse account at <https://accounts.eclipse.org/user/register> and fill in the
   GitHub username field.
2. Sign in to <https://open-vsx.org> with GitHub, open your profile, **Log in with Eclipse** and sign
   the **Publisher Agreement**.
3. Create an access token at <https://open-vsx.org/user-settings/tokens>.
4. Create the namespace (must match `publisher` exactly):

   ```sh
   npx ovsx create-namespace mamarizayev-mashrab -p <token>
   ```

5. Publish the first version with the token, either locally:

   ```sh
   npx ovsx publish piksel-icon-theme.vsix -p <token>
   ```

   or by adding the token as the repository secret `OVSX_PAT`, setting the variable
   `OPENVSX_PUBLISH` = `true` and re-running the `openvsx` job of the release workflow.
6. Ask for namespace ownership (removes the "unverified" badge):
   <https://github.com/EclipseFdn/open-vsx.org/issues/new/choose>.
7. Register a trusted publisher at <https://open-vsx.org/user-settings/trusted-publishers>
   (repository `mamarizayev-mashrab/piksel-icon-theme`, workflow `publish.yml`, environment
   `release`), then delete the `OVSX_PAT` secret. Make sure `OPENVSX_PUBLISH` = `true`.

## After the first release

- Add Marketplace and Open VSX badges to the README.
- Revoke the Open VSX token once trusted publishing works.
