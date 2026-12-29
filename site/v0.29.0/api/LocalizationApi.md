---
title: LocalizationApi
---

# LocalizationApi

v0.29.0 · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/v0.29.0/sdk/kardyn.d.ts#L961)

String localization catalogs with deterministic fallback and single-pass interpolation.

## configure

```ts
configure(config: LocalizationConfig): boolean;
```

## setLocale

```ts
setLocale(locale: string): boolean;
```

## locale

Current normalized lowercase locale; defaults to en.

```ts
locale(): string;
```

## t

Exact locale, primary language, fallback, then literal key. Missing placeholders stay visible.

```ts
t(key: string, params?: Record<string, string>): string;
```

## Related types

[LocalizationConfig](./LocalizationConfig)
