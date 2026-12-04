# 🔧 Gas Pipeline Simulator Pro v2.0
> **Interactive Natural Gas Pipeline Hydraulics & Optimal Diameter Simulator**  
> Based on: `Pipe size and Flow calculation - Copy.xls` (Engr. Joy Sarkar)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-brightgreen?style=for-the-badge&logo=github)](https://sarkarjoy86.github.io/Gas-pipeline-hydraulic-simulator/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

---

## 🌐 Live Web Version (GitHub Pages)
কোনো কিছু ইন্সটল না করেই যেকোনো ডিভাইস (কম্পিউটার, ল্যাপটপ, ট্যাবলেট বা মোবাইল) থেকে সরাসরি ব্রাউজারে চালাতে ভিজিট করুন:
👉 **[https://sarkarjoy86.github.io/Gas-pipeline-hydraulic-simulator/](https://sarkarjoy86.github.io/Gas-pipeline-hydraulic-simulator/)**

---

## 🚀 মূল বৈশিষ্ঠ্যসমূহ (Key Features)

1. **মাল্টি-ইকুয়েশন সাপোর্ট (Governing Gas Flow Equations):**
   - **Panhandle A:** Medium-to-high pressure natural gas transmission lines.
   - **Panhandle B:** High-pressure large diameter pipelines (Reynolds number independent).
   - **General Flow Equation:** Colebrook-White friction factor and transmission factor based.

2. **রিয়েল-টাইম ফ্লুইড ও গ্যাস ভিজ্যুয়ালাইজেশন (Physics Simulation):**
   - **Compressibility Dynamics:** ইনলেটে উচ্চ চাপে ঘন গ্যাস (dense electric cyan haze) এবং ডেলিভারিতে প্রেসার কমার সাথে সাথে ভেলোসিটি বৃদ্ধি ($v_2 > v_1$) ও সম্প্রসারণ।
   - **Methane Stream & Particles:** ৬০+ মিথেন গ্যাস কণার বাস্তবমুখী ট্রেইল এবং গতিশীল ফ্লো অ্যানিমেশন।
   - **Bourdon Dial Gauges:** ইনলেট ($P_1$) ও ডেলিভারি ($P_2$) প্রান্তের মেকানিকাল ক্রোম গেজ (Jitter & needle response সহ)।
   - **Industrial Burner Flame:** ডেলিভারি প্রেসার থ্রেশহোল্ড অতিক্রম করলে বাস্তব প্রাকৃতিক গ্যাসের নীল শিখা (Clean Flame) প্রজ্বলিত হয়।
   - **Interactive Laser HUD Probe:** পাইপলাইনের যেকোনো দূরত্বে মাউস হোভার করলেই সেই পয়েন্টের স্থানীয় চাপ ($P$), গতিবেগ ($V$) এবং ডায়ামিটার অ্যানালাইসিস প্রদর্শিত হয়।

3. **কম্প্রেসার স্টেশন ও মাল্টি-সেগমেন্ট পাইপলাইন:**
   - মধ্যবর্তী বুস্টার কম্প্রেসার স্টেশন যোগ করে লং-ডিসট্যান্স পাইপলাইনে প্রেসার রিস্টোরেশন সিমুলেশন।

4. **স্মার্ট পাইপ অপটিমাইজেশন ও কম্প্যারিসন টেবিল:**
   - 4" থেকে 24" পর্যন্ত স্ট্যান্ডার্ড স্টিল পাইপের অটোমেটিক হাইড্রোলিক ক্যালকুলেশন।
   - Velocity limit check, Outlet pressure threshold check এবং Best/Optimal size recommendation.

5. **প্রফেশনাল ইঞ্জিনিয়ারিং এক্সপোর্ট:**
   - ওয়ান-ক্লিক **PDF Engineering Report** এক্সপোর্ট।
   - প্রিসেট এক্সেল কেস লোডার (`Pipe size and Flow calculation - Copy.xls` কম্প্যাটিবল)।

---

## 💻 লোকাল ডেস্কটপ অ্যাপ মোড (Local Desktop Execution)

লোকাল কম্পিউটারে কোনো ব্রাউজার ফ্রেম বা অ্যাড্রেস বার ছাড়া সরাসরি অ্যাপ উইন্ডো হিসেবে চালাতে:
- ফোল্ডারে থাকা **`run_desktop_app.bat`** ডাবল ক্লিক করুন।
- অথবা **`create_desktop_shortcut.bat`** ডাবল ক্লিক করলে আপনার ডেস্কটপে স্থায়ী শর্টকাট তৈরি হবে (Smart App Control কোনো সিকিউরিটি ওয়ার্নিং দেবে না)।

---

## 📁 ফাইল স্ট্রাকচার (Repository Structure)

```
├── index.html                        <-- GitHub Pages Entrypoint & Standalone Web App
├── pipe_simulator.html               <-- Complete Simulator Source
├── main.js                           <-- Electron Desktop Host
├── package.json                      <-- Electron & Build Configuration
├── run_desktop_app.bat               <-- Instant Desktop App Launcher
├── create_desktop_shortcut.bat       <-- Desktop Shortcut Generator
├── build_exe.bat                     <-- Portable Windows .exe Builder
├── Pipe size and Flow calculation - Copy.xls <-- Engineering Baseline Reference
└── README.md                         <-- Project Documentation
```

---

## 👨‍💻 Author & Credits
- **Developed by:** Joy Sarkar
- **Repository:** [sarkarjoy86/Gas-pipeline-hydraulic-simulator](https://github.com/sarkarjoy86/Gas-pipeline-hydraulic-simulator)
- **License:** MIT License

---

## Windows program (Electron)

* Run from source: `npm start`
* Build the installer: double-click `build_exe.bat` (or `npm run dist`) -> `dist\GasPipelineSimulatorPro-Setup-x.y.z.exe`
  (per-user install, no administrator rights, Windows 10/11 64-bit).
* Run the self-tests: `node tools/test-license.js`, `npx electron tools/smoke-test.js`, `npx electron tools/activation-e2e.js`
* **Windows security prompts / code signing:** see [SIGNING.md](SIGNING.md).
* **Activation codes (switched off for now):** see [LICENSING.md](LICENSING.md).
* The logo/icon is `assets/logo.svg`; regenerate the icon files with `npm run icons`.
