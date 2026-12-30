SAMMOHANA update pack

1. Replace the contents of the existing root-level sammohana-dashboard.css with the supplied sammohana-dashboard.css.
2. Apply the exact focused patch in itihasa-yatra-click-fix.txt to the existing root-level itihasa-yatra.js. Do not replace the entire JS file with the patch.
3. Commit both changes and test the mission navigation on mobile.

The patch preserves the existing 50 missions. It does not yet implement chapter gating, daily limits, or weekly challenges; those should be added as a separate progression feature after navigation is stable.
