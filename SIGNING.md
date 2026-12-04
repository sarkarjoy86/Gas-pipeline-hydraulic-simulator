# Installing without Windows security warnings (code signing)

## What the installer already does right

* **Per-user install** (no administrator rights, no UAC prompt), installs to `%LOCALAPPDATA%\Programs`.
* Full file properties (name, version, publisher, copyright) and the program icon inside the `.exe`.
* Clean uninstaller, entry in *Settings > Apps*, Start-menu and desktop shortcuts.
* The program itself is hardened: no Node access from the page, sandboxed windows, no pop-ups, no outside navigation,
  all permissions denied, no network access.
* Scanned with Microsoft Defender: no threats found.

## What it cannot do without a certificate

Windows decides by **who signed** a program. An **unsigned** program is, by design, treated as unknown:

* **Windows 10 / Windows 11:** *SmartScreen* shows "Windows protected your PC". The user clicks **More info > Run anyway**.
* **Windows 11 with Smart App Control = On:** unknown/unsigned programs can be **blocked completely**
  ("An Application Control policy has blocked this file"). Downloaded files (which carry the web "Mark of the Web")
  are blocked even if the same folder runs when created locally. The only ways out are signing the program, or the user
  switching Smart App Control off (*Windows Security > App & browser control > Smart App Control*; it cannot be switched
  back on without reinstalling Windows).

No installer technology can avoid this; only a trusted signature can. That is the real fix:

| Option | Cost (approx.) | Result |
|---|---|---|
| **Azure Trusted Signing** (Microsoft) | about US$10 per month | Trusted by Windows and Smart App Control; SmartScreen reputation builds quickly |
| **OV code-signing certificate** (DigiCert, Sectigo, SSL.com ...) | about US$100-400 per year | Trusted; SmartScreen warning fades as downloads accumulate |
| **EV code-signing certificate** | about US$300-600 per year | Trusted; SmartScreen warning disappears immediately |
| Microsoft Store (MSIX) | US$19 once for an individual | Store signs it; no warnings |

## Using a certificate with this project (nothing else needs to change)

PFX file certificate:

```powershell
$env:CSC_LINK = "C:\path\to\certificate.pfx"
$env:CSC_KEY_PASSWORD = "the-password"
npm run dist
```

`electron-builder` then signs the program, the uninstaller and the installer automatically.

Azure Trusted Signing: add this to `build.win` in `package.json` (with your account values), set the
`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` environment variables, then `npm run dist`:

```json
"azureSignOptions": {
  "publisherName": "Your Company Name",
  "endpoint": "https://eus.codesigning.azure.net",
  "codeSigningAccountName": "your-account",
  "certificateProfileName": "your-profile"
}
```

## Until you have a certificate

* On Windows 10 and Windows 11 without Smart App Control: run the installer, choose **More info > Run anyway**.
* On a Windows 11 PC with Smart App Control on: sign the program (above), or turn Smart App Control off on that PC.
* A first run of a brand-new unsigned file can be refused once while Windows checks it online; trying again a minute later
  often works. This is Windows behaviour, not a fault of the program.
