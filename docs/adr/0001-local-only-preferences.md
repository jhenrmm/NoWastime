# Local-only Preferences, no accounts

NoWastime targets a general audience, but its first **User** is the developer and the product is still being validated. We decided that all **Preferences** and the **Estimated Avoided Watch Time** live entirely in the browser: no accounts, no backend, no sync. This keeps the extension private and useful immediately after install, with no infrastructure to operate; the cost is that a **User**'s choices cannot follow them to another browser or device.

## Considered Options

- **Accounts + cloud sync**: rejected for v1. It would add a backend, account management, and privacy obligations before the extension has proven useful, and would introduce a separate Customer role that the product does not yet have.
