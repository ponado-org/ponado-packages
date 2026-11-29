---
'@ponado-org/utils': minor
---

Remove `getVerbalAmount` from the `/lt` subpath now that amount verbalization has its own `/verbal` home. This is a breaking change for `/lt` consumers; import `getVerbalAmount` from `@ponado-org/utils/verbal` instead.
