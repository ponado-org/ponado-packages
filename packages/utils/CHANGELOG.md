# @ponado-org/utils

## 0.4.0

### Minor Changes

- 419ab08: Remove `getVerbalAmount` from the `/lt` subpath now that amount verbalization has its own `/verbal` home. This is a breaking change for `/lt` consumers; import `getVerbalAmount` from `@ponado-org/utils/verbal` instead.

## 0.3.0

### Minor Changes

- 66918b4: Add the `/verbal` subpath for amounts in words. It supports Lithuanian and English, optional currency declension (`EUR`, `USD`), cents remainders and a configurable cents suffix. The Lithuanian-only `/lt` `getVerbalAmount` now shares the same number-word core.

## 0.2.0

### Minor Changes

- 9ba47f1: Add numpad digit normalization, the `digitShortcuts()` quick-select helper, `shortcutParts()`/`shortcutCompactLabel()` label helpers, and an `ignoreSelector` option for `handleShortcuts()`.
