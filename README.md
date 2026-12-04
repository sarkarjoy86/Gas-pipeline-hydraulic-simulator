# Gas Pipeline Simulator Pro

> **Interactive Natural Gas Pipeline Hydraulics, Optimal Pipe Sizing & Real-Time Flow Visualization Suite**  
> Available both as a **Zero-Install Web Application (GitHub Pages)** and a **Hardened Windows Desktop Application (`.exe` via Electron)**.

[![Live Web App](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-1e8449?style=for-the-badge&logo=github)](https://sarkarjoy86.github.io/Gas-pipeline-hydraulic-simulator/)
[![Platform](https://img.shields.io/badge/Platform-Windows%20x64%20%7C%20Web-0b2545?style=for-the-badge&logo=windows)](README.md)
[![Electron](https://img.shields.io/badge/Electron-33.4.11-47848F?style=for-the-badge&logo=electron)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-2471a3?style=for-the-badge)](LICENSE.txt)

---

## Table of Contents

1. [Overview](#overview)
2. [Live Web Demo (GitHub Pages)](#live-web-demo-github-pages)
3. [Key Engineering Features](#key-engineering-features)
4. [Governing Hydraulic Equations](#governing-hydraulic-equations)
5. [Windows Desktop Application (`.exe`) Architecture](#windows-desktop-application-exe-architecture)
6. [How the Windows Installer (`.exe`) Is Built](#how-the-windows-installer-exe-is-built)
7. [Security Hardening & Offline Licensing](#security-hardening--offline-licensing)
8. [Repository Structure](#repository-structure)
9. [Development, Testing & Deployment](#development-testing--deployment)
10. [Author & License](#author--license)

---

## Overview

**Gas Pipeline Simulator Pro (v2.0)** is a single-source engineering calculation and visualization platform designed for natural gas transmission and distribution pipeline sizing. Originally calibrated against field engineering spreadsheets (`Pipe size and Flow calculation - Copy.xls`), it replaces static tabular lookups with an interactive, real-time hydraulic exploration workflow.

Engineers lock project constraints ($P_1$, $L$, $Q_{\text{req}}$, $P_{2,\min}$, $V_{\text{limit}}$), sweep outlet delivery pressures ($P_2$), test nominal steel pipe sizes (`1"`–`24"` NB) or custom wall thicknesses, inspect real-time SCADA-style physics animations, analyze multi-chart profiles, and export single-page A4 engineering PDF reports.

---

## Live Web Demo (GitHub Pages)

Run the simulator directly in any modern desktop or mobile browser with zero installation:

**[https://sarkarjoy86.github.io/Gas-pipeline-hydraulic-simulator/](https://sarkarjoy86.github.io/Gas-pipeline-hydraulic-simulator/)**

*(Served from `index.html`, kept synchronized with `pipe_simulator.html`.)*

---

## Key Engineering Features

### 1. Constraint-Lock & Interactive Tuning Workflow
- **Section A — Fixed Project Constraints (with Lock Toggle):**
  - Source Inlet Pressure $P_1$ (`psig`, `psia`, or `bar` with live `psia` conversion badge).
  - Pipeline Length $L$ (`km` or `miles` with live `L / 1.61` conversion badge).
  - Target Flow Rate $Q_{\text{req}}$ (`MMSCFD` synced with `scf/h` and `scm/h`).
  - Minimum Delivery Pressure Threshold ($P_{2,\min}$) and Maximum Velocity Safety Limit ($30\text{ m/s}$ / $98.4\text{ ft/s}$ default).
  - **Lock Toggle:** Prevents accidental edits to fixed constraints during downstream tuning.
- **Section B — Live Real-Time Tuning (`activeSimState`):**
  - Quick-select Nominal Bore (`NB`) pipe pills (`1"` through `24"`) plus editable `O.D.`, `Wall Thickness`, and continuous `I.D.` slider.
  - Real-time Outlet Pressure ($P_2$) slider and numeric input updating KPI cards, table highlights, charts, and the animation canvas at 60 FPS.
  - **Auto-Find Optimal I.D. & $P_2$ Solver:** Automatically locates the smallest pipe diameter and highest downstream $P_2$ (minimum pressure drop $\Delta P$) meeting both target flow and velocity thresholds.

### 2. Real-Time SCADA Canvas Visualization (`vizCanvas`)
- **Single Source of Truth (`activeSimState`):** Every dial gauge, gas stream particle, burner flame, and HUD probe reads directly from the live hydraulic state.
- **Compressible Gas Stream Physics:** Methane particle speed and wave turbulence scale dynamically with gas velocity ($V$); stops cleanly when $P_2 \ge P_1$; shifts to amber/red with a pulsing **`HIGH VELOCITY — EROSION RISK`** banner when $V > V_{\text{limit}}$.
- **Animated SCADA Station Skids:** Brushed metallic Inlet & Delivery stations featuring velocity-coupled spinning turbine flow rotors, pulsing status LEDs, bottom-mounted Bourdon dial gauges (`psia`), and a centered delivery methane flare stack.
- **Interactive Laser Inspection Probe:** Hover anywhere along the pipeline to inspect exact local distance ($km$), local pressure $P(x)$, and local velocity $V(x)$.
- **View Modes & Controls:** Switch between `Natural Gas Stream`, `Pressure Heatmap`, and `Velocity Vectors`, with `Play/Pause` and `0.5x / 1.0x / 2.0x` playback speed.

### 3. Multi-Tab Engineering Analytics & Single-Page A4 PDF Export
- **P2 Sweep Table:** Configurable pressure step (`1.0` to `20.0 psia`), highlighting the optimal point (`OPTIMAL`) vs. velocity violations and currently inspected row (`Active in Simulation`). Click any row to snap the live simulator to that pressure.
- **Compare Pipe Sizes:** Dynamically centers around the selected pipe size (showing 3 smaller + active + 3 larger sizes) with Flow & Velocity bar charts. Distinguishes the smallest viable **`OPTIMAL`** size from **`Oversized`** alternatives to avoid unnecessary CAPEX.
- **Pressure Profile:** Dual-axis segment-by-segment Pressure Drop & Velocity Growth curve, per-segment $\Delta P$ distribution chart, and a 10-segment hydraulic breakdown table.
- **Flow vs Diameter:** Achievable Flow vs Diameter, Outlet $P_2$ at Target $Q$ vs Diameter, and Velocity vs Diameter charts with an interactive sensitivity table.
- **Segment Profile:** $Q$ vs $P_2$ and $V$ vs $P_2$ sweep curves across the operating envelope.
- **Full-Screen Mode & 1-Page A4 PDF Report:** Expand charts/reports to full viewport width (`Esc` to exit) and export a compact, single-page A4 engineering PDF featuring KPIs, governing equations, two embedded high-DPI charts, segment/diameter tables, and sensitivity analysis.

---

## Governing Hydraulic Equations

### Primary Mode: Panhandle B (Modified)
Calibrated to standard natural gas transmission constants ($T_b = 520^\circ\text{R}$, $P_b = 14.73\text{ psia}$, $G \approx 0.60$) matching the reference Excel calculation sheets:

$$Q_{\text{MMSCFD}} = 0.00128089 \times \left(\frac{P_1^2 - P_2^2}{L_{\text{miles}}}\right)^{0.51} \times \text{ID}^{2.53}$$

Where:
- $P_1(\text{psia}) = P_1(\text{psig}) + 14.73$
- $L_{\text{miles}} = L_{\text{km}} / 1.61$
- $\text{ID} = \text{O.D.} - (2 \times \text{Wall Thickness})$ (inches)
- $Q_{\text{scf/h}} = (Q_{\text{MMSCFD}} \times 10^6) / 24$
- $Q_{\text{scm/h}} = Q_{\text{scf/h}} / 35.3147$
- $V_{\text{ft/sec}} = \dfrac{0.75 \times Q_{\text{scf/h}}}{\text{ID}^2 \times P_2}$, $\quad V_{\text{m/s}} = \dfrac{V_{\text{ft/sec}}}{3.28}$
- **Default Safety Velocity Threshold:** $V_{\text{limit}} = 30\text{ m/s}\ (98.4\text{ ft/s})$

### Theoretical Equations (Expandable Panel)
Full parametric equations supporting custom $G, E, Z, T, f$ sliders are available inside the **Theoretical Equations** accordion:
- **Panhandle A**
- **Panhandle B (Full)**
- **General Flow Equation**

---

## Windows Desktop Application (`.exe`) Architecture

The standalone Windows desktop edition wraps the web application inside **Electron (`v33.4.11`)** and packages it into a native per-user 64-bit NSIS installer via **`electron-builder` (`v25.1.8`)**.

```mermaid
flowchart TB
    subgraph Main["Electron Main Process (main.js — Node.js)"]
        Lock["Single Instance Lock"]
        Config["Load app-config.json"]
        LicGate["License Gate (license/license.js)"]
        WinMgr["BrowserWindow Manager & Security Hooks"]
        PdfIpc["IPC Handler: pdf:save (Offscreen printToPDF -> Native Save Dialog)"]
    end

    subgraph Preload["Sandboxed Preload Bridges (contextBridge)"]
        PreMain["preload.js -> window.desktopApp.savePdf()"]
        PreAct["preload-activation.js -> window.licenseApi"]
    end

    subgraph Renderer["Sandboxed Renderer Processes (No Node Access, Strict CSP)"]
        ActUI["activation.html (Shown only if licenseEnforced: true)"]
        SimUI["pipe_simulator.html (Hydraulic Engine, SCADA Canvas, Charts, Reports)"]
    end

    Lock --> Config --> LicGate
    LicGate -- "Valid / Disabled" --> WinMgr
    LicGate -- "Enforced & Missing" --> PreAct --> ActUI
    WinMgr --> PreMain --> SimUI
    SimUI -- "HTML Snapshot" --> PreMain --> PdfIpc
```

### Runtime Execution Flow
1. **Single-Instance Enforcement (`main.js`):** Prevents duplicate app windows via `app.requestSingleInstanceLock()`, focusing the existing window if launched again.
2. **Configuration & License Gate:** Reads `app-config.json` (`licenseEnforced: false` by default; overrideable with `GPS_FORCE_LICENSE=1`). When enabled, validates offline machine-bound activation keys before creating the main window.
3. **Hardened Window Creation:** Loads `pipe_simulator.html` inside a sandboxed Chromium renderer (`1440x900`) with a locked-down application menu (`File`, `View`, `Help`).
4. **Native A4 PDF Pipeline (`pdf:save` IPC):** When running in the desktop `.exe`, `preload.js` exposes `window.desktopApp.savePdf(html, fileName)`. `main.js` spawns an isolated, script-disabled hidden `BrowserWindow`, runs `webContents.printToPDF({ pageSize: 'A4', preferCSSPageSize: true })`, prompts a native Windows Save dialog, and opens the saved PDF automatically.

---

## How the Windows Installer (`.exe`) Is Built

The `.exe` installer is produced using **`electron-builder`** configured in `package.json` (`build` section) and automated via `build_exe.bat`.

### Build Configuration (`package.json`)
- **App ID:** `com.joysarkar.pipe.simulator`
- **Product Name:** `Gas Pipeline Simulator Pro`
- **Packaging:** `asar: true` with `compression: "maximum"`
- **Bundled Payload (`build.files`):** `main.js`, `preload.js`, `preload-activation.js`, `pipe_simulator.html`, `activation.html`, `app-config.json`, `license/**/*`, `assets/icon.png`, `package.json` *(private keys in `license-tools/`, dev scripts in `tools/`, and Excel baselines are excluded from the end-user `.exe`)*.
- **Windows NSIS Target:** Per-user 64-bit (`x64`) installer (`oneClick: false`, `requestedExecutionLevel: "asInvoker"`, no administrator privileges required), outputting:
  `dist/GasPipelineSimulatorPro-Setup-2.0.0.exe`

### Step-by-Step Build Process

1. **Automated Pre-Dist Hook (`tools/prepare-build.js`):**
   Before `electron-builder` runs, the `predist` / `prepack` script automatically downloads and extracts `winCodeSign-2.6.0` using `7za.exe` (`-snld`) into `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign`, skipping macOS symlinks that normally fail on Windows without Developer Mode or Admin rights.
2. **Build Commands:**
   ```powershell
   # Option 1: Double-click build_exe.bat (installs dependencies + builds installer)
   .\build_exe.bat

   # Option 2: Build via npm scripts
   npm install
   npm run icons   # (Optional) Regenerate assets/icon.png & assets/icon.ico from assets/logo.svg
   npm run dist    # Produces dist\GasPipelineSimulatorPro-Setup-2.0.0.exe
   npm run pack    # Produces unpacked directory build in dist\win-unpacked\ (fast local testing)
   ```
3. **Zero-Install Local App Launchers (Alternative to `.exe`):**
   - `run_desktop_app.bat`: Runs via local Electron (`npx electron .`) if installed, or launches Microsoft Edge / Chrome in native frameless `--app` window mode.
   - `create_desktop_shortcut.bat`: Creates a Windows Desktop shortcut running Edge `--app` mode without SmartScreen warnings.
   - `unblock_exe.bat`: Runs PowerShell `Unblock-File` on locally built `.exe` binaries if Windows Defender flags the file.

---

## Security Hardening & Offline Licensing

- **Renderer Isolation:** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`, `allowRunningInsecureContent: false`, and `devTools: !app.isPackaged`.
- **Content Security Policy (CSP):** Strict meta CSP in `pipe_simulator.html` (`default-src 'self'; object-src 'none'; connect-src 'self'; frame-src 'none'`).
- **Navigation & Permission Lockdown:** Blocks pop-ups (`setWindowOpenHandler`), prevents navigating away from `file://`, blocks `<webview>`, and denies all Chromium hardware permissions (camera, microphone, geolocation).
- **Offline Cryptographic Licensing (`LICENSING.md`):** Dormant by default (`licenseEnforced: false`). Uses an asymmetric signature scheme where `license-tools/private-key.pem` (vendor-only, git-ignored) signs customer `GPS1.<data>.<signature>` keys, and `license/public-key.js` verifies machine ID binding (`XXXX-XXXX-XXXX-XXXX`), expiration dates, and clock-rollback tampering completely offline.
- **Code Signing (`SIGNING.md`):** Supports PFX certificates (`CSC_LINK` / `CSC_KEY_PASSWORD`) or Azure Trusted Signing directly through `electron-builder`.

---

## Repository Structure

```text
├── index.html                        # GitHub Pages entrypoint (synced with pipe_simulator.html)
├── pipe_simulator.html               # Complete simulator UI, Excel hydraulic engine & SCADA canvas
├── main.js                           # Electron main process (window lifecycle, security, printToPDF IPC)
├── preload.js                        # Main window contextBridge (window.desktopApp.savePdf)
├── preload-activation.js             # Activation window contextBridge (window.licenseApi)
├── activation.html                   # Offline license activation UI (dormant unless enabled)
├── app-config.json                   # Build-time feature flags (licenseEnforced: false)
├── package.json                      # Dependencies, npm scripts & electron-builder NSIS configuration
├── package-lock.json                 # Locked npm dependency tree
├── assets/
│   ├── logo.svg                      # Vector application icon source
│   ├── icon.png                      # App window & bundle PNG icon
│   └── icon.ico                      # Windows executable & installer icon
├── license/
│   ├── license.js                    # Offline license signature verification & clock check
│   └── public-key.js                 # Embedded public verification key
├── tools/
│   ├── prepare-build.js              # Pre-dist Windows winCodeSign cache extractor
│   ├── make-icon.js                  # SVG-to-PNG/ICO asset generator
│   ├── license-tool.js               # CLI utility for issuing/verifying offline activation keys
│   ├── test-license.js               # Unit test suite for offline license verification
│   ├── smoke-test.js                 # Electron startup & simulation smoke test
│   └── activation-e2e.js             # End-to-end activation window Electron test
├── build_exe.bat                     # One-click Windows NSIS installer builder
├── run_desktop_app.bat               # Instant desktop launcher (Electron or Edge/Chrome app mode)
├── create_desktop_shortcut.bat       # Windows Desktop shortcut generator
├── unblock_exe.bat                   # PowerShell SmartScreen/MOTW unblocker for local builds
├── Pipe size and Flow calculation - Copy.xls  # Original engineering Excel baseline reference
├── LICENSING.md                      # Offline activation system documentation
├── SIGNING.md                        # Windows SmartScreen & code signing guide
├── LICENSE.txt                       # MIT License (renamed from LICENSE to prevent NTFS collision with license/)
└── README.md                         # Project documentation
```

---

## Development, Testing & Deployment

### Run from Source
```powershell
npm install
npm start
```

### Automated Tests
```powershell
# Run offline licensing unit tests
npm test

# Run Electron UI & startup smoke tests
npx electron tools/smoke-test.js

# Run end-to-end activation flow test
npx electron tools/activation-e2e.js
```

### GitHub Pages Deployment
1. Merge updates into the `main` branch.
2. Open **Repository Settings → Pages**.
3. Set **Source** to `Deploy from a branch`, **Branch** to `main`, and folder to `/ (root)`.
4. Visit `https://sarkarjoy86.github.io/Gas-pipeline-hydraulic-simulator/`.

---

## Author & License

- **Author:** Joy Sarkar ([`@sarkarjoy86`](https://github.com/sarkarjoy86))
- **Repository:** [sarkarjoy86/Gas-pipeline-hydraulic-simulator](https://github.com/sarkarjoy86/Gas-pipeline-hydraulic-simulator)
- **License:** Licensed under the [MIT License](LICENSE.txt).
