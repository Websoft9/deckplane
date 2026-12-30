# Internationalization

English defines the design contract and is the only documentation language. Consumers choose locales, own message catalogs and translate their interfaces. Browser locale, demo preferences and legacy `?translation=zh` links do not change the documentation language. Open `/brand/primitives/internationalization/` for localized UI examples.

Use the [published guides](../docs/product/content/localization.mdx) as the English source. For migration from earlier rule downloads, see the [changelog](../docs/resources/changelog.mdx).

## Shared foundations · `i18n.layout`

Use the [Brand internationalization rules](../docs/brand/primitives/internationalization.mdx). Verify at 320, 375 and 1440 CSS px, in both themes and at 200% zoom, with keyboard access and spoken labels.

## Campaign localization · `brand.localization`

Use [Brand internationalization](../docs/brand/primitives/internationalization.mdx#adapt-a-campaign-for-a-new-market) to compare headlines and destinations. Adapt the headline, CTA, image and alternative text together. Preserve the offer and verified limits. Check the target locale through the next step. For indexed pages, publish translated titles, descriptions, locale-specific canonical URLs and reciprocal `hreflang` links. Record asset rights per market. See [Brand](brand.md).

## Product UI · `product.localization`

Use `/product/content/localization/` to compare counts, failures and recovery. Choose plural forms with the locale's message formatter or `Intl.PluralRules`; translate complete messages with named placeholders. Keep provider values, input, selection and focus stable. Sort display names with `Intl.Collator`. Use the [cloud glossary and formatting rules](content.md) for labels, timestamps and prices. Verify zero, one, many and missing readings separately.
