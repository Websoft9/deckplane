# Page and component principles

## Industrial minimalism

See [Deckplane’s design philosophy](../docs/brand/primitives/introduction.mdx) and [Design principles](../docs/brand/primitives/principles.mdx) for the published guidance. The [Arco introduction](https://arco.design/docs/spec/introduce) informed the choice to explain the philosophy with a single illustration. The assembly drawing in `Industrial.tsx` is original Deckplane artwork and illustrates a control panel above application and infrastructure layers, not a deployment topology. Industrial minimalism narrows to three commitments: layered systems (show application, runtime and infrastructure relationships), engineering clarity (flat surfaces, 1px rules, exact units, restrained shadows) and restrained AI (state and evidence first, proposals separate from actions, confirmation required).

Apply `design.philosophy` and `design.principles` with `object.state` and `ui.context`. For the [AppOS update example](product-research/appos.md), verify:

| Principle                       | Review question                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------ |
| Show the state first            | Can readers distinguish a running version from a failed update?                      |
| Answer before explaining        | Is the result clear before diagnostic details appear?                                |
| Reveal complexity progressively | With diagnostics closed, are the affected version and route to evidence visible?     |
| Explain before asking           | Are prerequisites, costs and effects clear before commitment?                        |
| Preserve the user's context     | Does invalid input survive and does returning preserve filters, selection and focus?  |
| Keep related things together    | Are dependencies and affected resources shown together?                              |
| Carry identity across views     | Do the app and host retain their identities when panels reflow?                      |
| Share one model of the system   | Do people, APIs and AI agents read the same state and relationships?                 |
| Make change recoverable         | Does a failed operation keep the running release and offer a safe next step?         |
| Confirm impact before acting    | Is the affected app and infrastructure named before a destructive or retry action?   |

## Contexts

| Context         | Page elements                                              | Guidelines                                                                                                                        |
| --------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `marketing`     | Header → Hero → Feature grid → Pricing → FAQ → CTA → Footer | Use one H1 and emphasize the primary action. Get prices, billing periods and currencies from the CMS. Sections are reference implementations, not package exports. |
| `product`       | Dashboard, Table, DeploymentStatus, ResourceUsage, Tabs    | Prioritize readings, status and actions. Confirm high-risk operations and preserve context on failure.                            |
| `documentation` | Contents, headings, examples, code and next steps          | Link directly to sections and keep text selectable. On narrow screens, confine horizontal scrolling to code and table containers. |

Choose the `data-w9` context first. Use [context spacing](foundations.md) for panels, rows and sections. Use `line` for component boundaries and `control` for interactive controls. Apply the `sm`, `md`, `lg` and `pill` radius tokens to compact elements, buttons, groups and badges respectively. Reserve `shadow-sm` for overlapping transient surfaces; do not use shadows for static structure. Default transitions to 150ms and respect reduced-motion preferences.

## Cloud interfaces

Map provider observations to [independent dimensions](state-model.md) in the application adapter. Keep the existing seven-value status API for compatible labels. Label missing readings as unknown instead of substituting zero. Show deployment steps, timestamps and results. Pass only redacted text to log views. The application supplies charges and download URLs and controls chat messages and pending states.

## Shared components

Start new features in the consuming application. Once a second real use case emerges, apply the [shared control criteria](architecture.md#when-to-add-a-shared-control). Include migration examples for public API changes. Consumers should use versioned releases rather than tracking the main branch.
