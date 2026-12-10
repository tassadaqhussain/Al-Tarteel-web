# Cryptography configuration and rotation

All API cryptography goes through `backend/src/crypto/` (`CryptoProvider` over `KeyManager`).
Set the variables below in `backend/.env`.

| Variable | Default | Purpose |
|---|---|---|
| `JWT_SECRET` | required in production | Current token signing key |
| `JWT_KEY_ID` | `k1` | `kid` written into new tokens |
| `JWT_PREVIOUS_KEYS` | empty | `kid:secret,...` still accepted for verification |
| `JWT_LEGACY_KEY_ID` | `k1` | Key for tokens that have no `kid` |
| `CRYPTO_JWT_ALG` | `HS256` | `HS256`, `HS384`, `HS512` |
| `CRYPTO_HASH_ALG` | `sha256` | `sha256`, `sha384` for token and sign-in code hashes |
| `EMAIL_CODE_SECRET` | derived from `JWT_SECRET` | Sign-in code MAC key |
| `ANALYTICS_SALT` | derived from `JWT_SECRET` | Visitor pseudonym salt |
| `LEGACY_PASSWORD_PEPPER` | `JWT_SECRET` | Pre-bcrypt password hashes |
| `DATA_ENCRYPTION_KEY` | empty (plaintext) | 32 bytes, `openssl rand -base64 32`; encrypts the SMTP password |
| `DATA_ENCRYPTION_KEY_ID` | `d1` | Id stored with each ciphertext |
| `DATA_ENCRYPTION_PREVIOUS_KEYS` | empty | `kid:base64,...` for rotation |
| `SMTP_REQUIRE_TLS` | `true` | Require STARTTLS on non-465 ports (localhost exempt) |

The API refuses to start with `NODE_ENV=production` and a missing or placeholder `JWT_SECRET`.
`ALLOW_INSECURE_DEV_SECRETS=1` is for the local `docker-compose.yml` only.

## Moving to SHA-384

Deploy first with the defaults. Once that is stable, set `CRYPTO_JWT_ALG=HS384` and
`CRYPTO_HASH_ALG=sha384`. Old tokens and hashes stay valid. Rolling back the code after
this signs out users whose refresh tokens were stored as SHA-384.

## Rotating the token key

1. Before the first rotation, set `LEGACY_PASSWORD_PEPPER` to the current `JWT_SECRET`
   and keep it, or accounts with pre-bcrypt hashes can no longer sign in.
2. Set `JWT_PREVIOUS_KEYS=k1:<old secret>`, `JWT_KEY_ID=k2`, `JWT_SECRET=<new>`.
3. After the access token lifetime has passed, remove the old entry.

## Encrypting the SMTP password

Set `DATA_ENCRYPTION_KEY` and restart; an existing plaintext value is encrypted at boot.
Back the key up: without it the password has to be entered again. Older code cannot read
encrypted values, so re-save the password if you roll back.

## Deploy SSH host verification

On the server:

```bash
ssh-keygen -l -f /etc/ssh/ssh_host_ed25519_key.pub
```

Save the `SHA256:...` value as the GitHub secret `AWS_EC2_HOST_FINGERPRINT`. If the deploy then
reports a fingerprint mismatch, the SSH client negotiated another host key type; use that
key's fingerprint (`ssh_host_ecdsa_key.pub`) instead.

## TLS

`deploy/nginx/pqc-tls.conf` pins `X25519MLKEM768` with classical fallback.
`scripts/install-nginx-pqc.sh` installs it only if nginx uses OpenSSL 3.5+ and accepts it.
Do not set `ecdhCurve` in Node code, which would drop the hybrid group.

## Not done on purpose

Login tokens are signed and verified by the same API, so they stay symmetric. ML-DSA
signatures (2.4 KB and up) would strain or exceed cookie and proxy header limits.
