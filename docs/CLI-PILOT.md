# ALX CLI R5 pilot

The website distributes the R5 Linux client as an unsigned Debian package. The package includes an account-aware launcher, the existing R5 executable, and third-party notices. It does not install a background service, bootstrap a local owner, or enable remote administration.

## Getting started

1. Create an ALX account or sign in at [Client space](https://alilabsx.com/client/#/cli).
2. Follow the [installation guide](https://alilabsx.com/ai-infrastructure/cli/install/) on x86-64 Debian-based Linux with glibc 2.39 or newer. Compare the SHA-256 digest before installing. The checksum detects file changes and is not a publisher signature.
3. Run `alx-r5 platform` as your regular OS user. Generate a one-time code in the CLI view and enter it at the terminal prompt. Never put a password or code on the command line.
4. Use `alx-r5 platform check git cargo docker` to check executable availability. Help and version work without signing in. Replace the command name `alx` in upstream help with `alx-r5` for this package.
5. For protected infrastructure inventory, an administrator must provision the corresponding local R5 owner service. Use `alx-r5 doctor` to check it. Only then use `alx-r5 auth login` and `alx-r5 infra --browse`. A website login grants no local administrative permissions.

## Session and failure handling

The signed-in portal issues a single-use code valid for five minutes. Issuing another replaces the grant for that browser session. After redemption, a launch-only token is cached in a private user directory for up to one hour. The launcher checks with the server on each invocation except version, help and local logout. A signed-out, inactive, expired or revoked session cannot authorize another launch. A server restart clears pending codes and grants.

The audit records account ID, release and approval time. This measures authorizations through the launcher, not successful command completion or every invocation of an independently extracted client binary. Command arguments, credentials from the local owner service and machine inventory are not submitted by the launcher.

If a code expires, request another. After a rate limit, wait a minute. If the endpoint is unavailable, retry later. An unreachable local socket is a separate provisioning issue. Never run the CLI with sudo. Revoke the grant in the client space, then remove local state with `alx-r5 pilot-logout`. Uninstall with `sudo apt remove alx-cli-r5`.

## Release maintenance

Use Python 3, dpkg-deb, Cargo and the matching locked crate cache. Run `python3 scripts/package-cli.py /path/to/r5-preview`. The packager checks the frozen binary digest, does not include the owner's service or configuration and writes the package and checksum to public/downloads. The page generator checks the digest against that file. Test extraction, the offline metadata checks, sign-in, revocation, and the website build before publishing a replacement. The account endpoints are operated separately in the ALX client service and the operations console proxy.
