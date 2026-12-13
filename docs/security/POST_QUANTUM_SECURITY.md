# STABLOCITY Post-Quantum Security Program
Status: implementation foundation / not yet PQC-enabled
Date: 2026-12-05

## Objective
Make cryptographic agility and a measured migration to NIST-standardized post-quantum cryptography (PQC) a first-class security capability across STABLOCITY CRM, STABLOCITY RM and G.H.O.S.T. Protect customer data with a defensible migration path while preserving customer ownership, offline recovery and backward compatibility.

This document is an engineering plan. It does NOT assert that this repository or its deployed service currently provides post-quantum protection.

## Standards baseline
- NIST FIPS 203: ML-KEM for key establishment / encapsulation. Default evaluation target: ML-KEM-768.
- NIST FIPS 204: ML-DSA for digital signatures. Evaluate ML-DSA-65 for release signing.
- NIST FIPS 205: SLH-DSA as a hash-based signature alternative where its size/performance trade-offs are justified.
- Use current NIST transition guidance, protocol standards and vetted implementations. Do not implement cryptographic primitives or hybrid combiners in application code.

## Security architecture
1. Cryptographic inventory: enumerate every use of RSA, ECDH/ECDSA, Ed25519, HMAC, SHA-2, AES, TLS, OAuth, TOTP, cookies, API tokens, package hashes and backup encryption. Record purpose, owner, data lifetime, algorithm, key location, rotation and migration path. Distinguish public-key algorithms from symmetric primitives and hashes.
2. Crypto agility: introduce versioned algorithm identifiers and key IDs in encrypted envelopes, backup manifests and signed release metadata. Support key rotation, rollback, recovery and migration without silently downgrading.
3. Backups at rest: use a vetted ML-KEM-768 implementation to encapsulate a random data-encryption key, then use authenticated symmetric encryption (AES-256-GCM or an approved equivalent) for backup contents. Authenticate the envelope metadata as associated data. Include classical recovery only as an explicitly documented transition option; never invent a bespoke hybrid combiner. Protect private decapsulation keys separately from backup files. Test loss, rotation and offline restore.
4. Software authenticity: sign release manifests and package digests with ML-DSA-65 using a protected offline or managed signing key. During transition, support dual signatures only when the verification policy requires both and the trust model is documented. Verify before install/update; reject missing, invalid, expired or downgraded signatures. SHA-256 checksums alone are integrity checks, not publisher authentication.
5. Network transport: assess TLS at the actual hosting edge and origin. Adopt hybrid X25519 + ML-KEM-768 only where the provider, TLS stack and client ecosystem support a standardized interoperable group. Record negotiated groups and protocol evidence. Do not claim application-level PQC from a browser or provider merely supporting it.
6. Existing credentials: keep password hashing, TOTP/HMAC and AES protections correctly classified. PQC does not automatically replace symmetric encryption, password hashing, HMAC or TOTP. Encrypt TOTP seeds at rest and manage key separation regardless of PQC rollout.
7. Key custody: separate encryption, signing, session and application secrets. No private signing key in source control, customer ZIP, browser bundle or the same backup it signs. Document revocation, rotation, escrow/recovery and customer-managed-key options.
8. Dependencies: choose maintained, reviewed implementations with a clear support and validation status. Pin versions, produce an SBOM, scan transitive dependencies, review licenses, and test supported CPU/OS/container targets. Do not claim FIPS validation unless the exact cryptographic module and operating configuration are validated.

## Release gates
- No production deployment until tests, migration, rollback and recovery pass.
- Known-answer tests and cross-implementation interoperability tests for ML-KEM and ML-DSA.
- Tamper tests: modified ciphertext, metadata, package, signature, key ID and algorithm downgrade must fail closed.
- Backup/restore: clean install, encrypted backup, move to separate machine, restore with separately held key, rotate key, restore older supported format.
- Signature: valid package accepted; altered package, wrong signer, revoked key and missing signature rejected.
- Performance and compatibility tests on supported customer hardware and browsers.
- Live TLS handshake evidence from each production hostname and supported client profile.
- Document residual classical dependencies and any provider limitations.

## Claims policy
Allowed before completion: "PQC migration in development" and "designed for cryptographic agility" only once the corresponding design is present and reviewed.
Not allowed until evidence exists: "quantum-safe", "quantum-proof", "fully post-quantum", "harvest-now-decrypt-later protected", or "future-proof".
After implementation, state exactly which data paths, algorithms, versions, endpoints and deployment configurations are covered. Never imply that a PQ backup format makes TLS, login, OAuth or the entire product post-quantum.

## Priority sequence
P0: inventory + dependency/hosting assessment + threat model.
P1: versioned encrypted backup envelope using ML-KEM-768 + AES-256-GCM; migration and offline restore.
P2: ML-DSA-65 signed release manifests and installer verification.
P3: TLS hybrid capability assessment and enablement where supported.
P4: secret/key custody, rotation, customer documentation, SBOM, reproducible test evidence and independent review.

## Sources
- NIST PQC project: https://csrc.nist.gov/Projects/Post-Quantum-Cryptography
- NIST FIPS 203: https://csrc.nist.gov/pubs/fips/203/final
- NIST FIPS 204: https://csrc.nist.gov/pubs/fips/204/final
- NIST FIPS 205: https://csrc.nist.gov/pubs/fips/205/final
- NIST IR 8547 (October 2026): https://doi.org/10.6028/NIST.IR.8547
- NSA PQC transition advisory (December 2, 2026): https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/

## G.H.O.S.T. implementation scope
- Preserve the local-first boundary: meeting audio, transcripts and Blueprints remain on the user's device unless the user explicitly invokes a remote service/export.
- Inventory browser session cookies, server API authentication, signing secrets, Gemini transport and any optional cloud handoff.
- Do not claim browser-side local storage is encrypted merely because HTTPS is used.
- Evaluate encrypted user-controlled exports and backup envelopes using the shared ML-KEM/AES design; private keys must not be shipped in the web bundle.
- Verify release artifacts and server-side API/session signing separately from CRM/RM keys.
- Document exactly which data leaves the device for Gemini processing and which protection applies in transit and at rest.
