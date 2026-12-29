# Release Updates Maintenance Rule

Whenever any new feature, user-facing improvement, schema/API capability, or bug fix is implemented in **Aalayam**:

1. Update [`public/releases.json`](../../public/releases.json) (which powers [`public/updates.html`](../../public/updates.html)):
   - Bump `latestVersion` (following semantic versioning, e.g. `1.4.1` for fixes/tweaks or `1.5.0` for new features).
   - Add or update the corresponding release object at the top of `releases` with `version`, `date`, `tag`, `summary`, and categorized `sections` (`New`, `Improved`, or `Fix` badges).
2. Keep [`package.json`](../../package.json) `"version"` aligned with `latestVersion` in `public/releases.json`.
