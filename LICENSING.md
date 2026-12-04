# Activation codes (dormant for now)

The program contains a complete, **offline** activation-code system. It is **switched off**: users see nothing about it and
the program runs freely. When you want to sell subscriptions, you switch it on and hand out activation codes.

## How it works

* You own a **private key** (`license-tools/private-key.pem`). It signs activation codes. It is never part of the program.
* The program contains only the matching **public key** (`license/public-key.js`). It can *check* a code but cannot *create* one,
  so customers cannot make their own codes.
* A code looks like `GPS1.<data>.<signature>`. It carries the customer name, an optional expiry date and an optional
  computer ID. Any change to a code breaks its signature.
* Checking needs no internet. The program also notices a computer clock that was turned back to cheat an expiry date.

> **Back up `license-tools/private-key.pem`** (USB stick / password manager) and never share or commit it
> (it is already git-ignored). If it is lost you can still run the program, but you can no longer make codes that
> the already-delivered builds accept.

## Switch it on

1. Open `app-config.json` and set `"licenseEnforced": true`.
2. Build a new installer: `npm run dist`.
3. Ship that installer. On first start it shows an activation window with the computer's ID and a field for the code.

To test without editing the file, start the app with the environment variable `GPS_FORCE_LICENSE=1`.

## Make a code for a customer

```powershell
# one year, works on any computer
node tools/license-tool.js issue --customer "ABC Engineering Ltd" --days 365

# fixed end date, locked to one computer (customer sends you the ID shown in the activation window)
node tools/license-tool.js issue --customer "ABC Engineering Ltd" --until 2027-12-31 --machine 357E-6502-7A91-33EB

# no expiry (perpetual)
node tools/license-tool.js issue --customer "ABC Engineering Ltd"

# check a code
node tools/license-tool.js verify "GPS1...."
```

Send the printed `GPS1....` text to the customer. They paste it into the activation window once; it is stored on that
computer (`%APPDATA%\gas-pipe-diameter-simulator\license.json`) and re-checked at every start. When a subscription ends,
the code expires by itself; renewing = send a new code with a later date.

## Tests

```powershell
node tools/test-license.js              # unit tests of the code checking
npx electron tools/activation-e2e.js    # the real activation window + start-up flow (uses a temporary profile)
```

## Changing the key pair

`node tools/license-tool.js init` creates a new pair (and refuses to overwrite an existing one). A new pair invalidates
all earlier codes, so only do this deliberately, and rebuild the installer afterwards.
