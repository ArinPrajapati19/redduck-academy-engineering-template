# Solution

## Language

language: "typescript"

## Why derive the identifier from content

A registry forces every verifier to trust a central keeper (and its availability and honesty): the registry says "id X points to content Y", and you have to take its word for it. With a content-derived identifier (`sha256` over canonically sorted `[key, value]` pairs), any party holding the content can recompute the exact same identifier locally without querying a registry or trusting an authority.

## What changes when the content changes

Because the identifier is a cryptographic hash of the content, any modification—even a single character in one field—produces a completely different identifier:
- **As a feature:** Substitution and tampering are immediately detectable by anyone holding the content and the expected id, with no central verifier required.
- **As a constraint:** An identifier is permanently bound to one exact snapshot of content; you cannot mutate the content in place while keeping the same identifier (updating content necessarily creates a new identifier).
