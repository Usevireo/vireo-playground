# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 1.5.x | Yes |
| 1.4.x | Yes |
| 1.3.x | Yes |
| 1.2.x | Yes |
| 1.1.x | Yes |
| 1.0.x | No |

## Reporting a vulnerability

Please report security issues privately through GitHub: open the [Security tab](https://github.com/Usevireo/vireo-playground/security) of this repository and choose **Report a vulnerability**. Do not open a public issue.

Include what you found, how to reproduce it, and the impact you expect. We will acknowledge the report, keep you updated while we fix it, and credit you in the release notes if you want.

## Scope

This library runs entirely in the caller's process or browser and makes no network calls. Relevant reports include, for example:

- input that makes `decide`, `decideBatch` or `decodeShare` throw, hang or use excessive memory
- share links that can inject markup into a page that renders them with the demo code
- CSV output that is unsafe to open in spreadsheet software

## Contract address

The only official $VIREO contract address is `0x1db2985a29fcd16a6c70f1c9f169440bd299bddf`, published on [usevireo.dev](https://www.usevireo.dev/#token) and [@Usevireo](https://x.com/usevireo). Treat any other address claiming to be Vireo as a scam.
