# Security

ZeroUpload is a static site. Tools run in the visitor’s browser. There is no account system and no server that receives pasted text.

## Reporting

Please report a vulnerability through [GitHub private vulnerability reporting](https://github.com/arindammajee/zeroupload-devtools/security/advisories/new) on this repository. Do not open a public issue for a security bug, and do not include a proof of concept that would leak someone else’s data.

## In scope

- Cross-site scripting or HTML injection in a tool, including the QR preview and any rendered output
- A Content-Security-Policy bypass that lets pasted text, file bytes, or query results leave the browser
- A dependency issue that executes untrusted code in the page

## Out of scope

- The token counter and the VRAM estimator being approximate
- The SQL engine failing to download when jsDelivr is blocked. That download is disclosed on the SQL page
- Missing a feature, or a tool disagreeing with another implementation on purpose (for example, the JWT decoder does not verify signatures)

## Supported versions

Security fixes land on `main` and ship with the next GitHub Pages deploy of [arindammajee.com/zeroupload-devtools](https://arindammajee.com/zeroupload-devtools/).
