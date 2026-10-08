# Tipri database/product upgrade

This release replaces the old contribution-media array with a normalized contribution-media table and adds:
- editorial roles and moderation workspace
- contribution review lifecycle
- knowledge revisions
- verification trail
- knowledge holders
- provenance and source relationships
- locations and field observations
- knowledge graph relations
- AI message source citations
- persistent saved knowledge
- QR records
- stronger public/private RLS boundaries

Existing frontend routes remain in place; the new `/moderation` route is added for reviewer/moderator/admin accounts.
