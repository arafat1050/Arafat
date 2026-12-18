# Security Specification & Payload-First TDD

## 1. Data Invariants
- `site_content/published` is publicly readable (`get` only, no `list` scraping needed), while `site_content/draft` is strictly restricted to verified admins (`isAdmin()`).
- `projects` and `gallery` items with `visible == false` can NEVER be read (`get` or `list`) by public visitors; only `isAdmin()` may read hidden items.
- `contact_messages` contains visitor PII (name, email, message). Public visitors may `create` a message ONLY with `read == false`, `createdAt == request.time`, and strict field bounds; public visitors can NEVER `get`, `list`, `update`, or `delete` any contact message.
- Only verified admins (`request.auth != null && request.auth.token.email_verified == true` and either matching the bootstrapped owner email `mohammedarafathossain360@gmail.com` or existing in `/admins/{uid}`) may mutate portfolio content or read/manage `contact_messages`.
- All document IDs must match `^[a-zA-Z0-9_-]+$` and be `<= 128` characters.
- No unbounded arrays (`tags.size() <= 10`, `phones.size() <= 5`, `journeyTimeline.size() <= 10`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `site_content/published` -> `PERMISSION_DENIED`
2. Authenticated non-admin user updating `projects/{id}` -> `PERMISSION_DENIED`
3. Unverified email (`email_verified: false`) matching admin email attempting write -> `PERMISSION_DENIED`
4. Public visitor reading `site_content/draft` -> `PERMISSION_DENIED`
5. Public visitor querying `projects` without `visible == true` filter (or reading hidden project) -> `PERMISSION_DENIED`
6. Public visitor reading or listing `contact_messages` -> `PERMISSION_DENIED`
7. Visitor creating `contact_messages` with `read: true` pre-set -> `PERMISSION_DENIED`
8. Visitor creating `contact_messages` with backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`
9. Shadow field injection (`isAdmin: true` or `extraField: "hack"`) on `projects` or `contact_messages` -> `PERMISSION_DENIED`
10. Oversized ID poisoning (`projectId` > 128 chars or containing invalid symbols) -> `PERMISSION_DENIED`
11. Unbounded array injection (`tags` with 25 items on `projects`) -> `PERMISSION_DENIED`
12. Non-admin attempting self-escalation by creating `/admins/{uid}` -> `PERMISSION_DENIED`

