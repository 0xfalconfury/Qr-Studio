<h1 align="center">✨ QR Studio — 3D &amp; Artistic QR Code Generator</h1>

<p align="center">
  <strong>Where Creativity Meets Connectivity.</strong><br />
  A modern browser-based QR code studio for creating beautiful, artistic, and interactive 3D QR codes.
</p>

<p align="center">
  <a href="https://qr-genarator-taz.netlify.app/">
    <img src="https://img.shields.io/badge/🌐_Live_Demo-Visit_QR_Studio-8B5CF6?style=for-the-badge" alt="Live Demo" />
  </a>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Web-0EA5E9?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/Backend-Not_Required-22C55E?style=flat-square" alt="No Backend" />
  <img src="https://img.shields.io/badge/3D_Export-STL_%7C_GLB-F59E0B?style=flat-square" alt="3D Export" />
  <img src="https://img.shields.io/badge/Status-Active-22C55E?style=flat-square" alt="Status" />
</p>

---

## 🌐 Live Demo

Experience QR Studio directly in your browser:

👉 **[🚀 Launch QR Studio](https://qr-genarator-taz.netlify.app/)**

No installation, account, or backend required.

---

## 📸 Application Preview

QR Studio combines powerful QR generation tools with creative customization and interactive 3D visualization.

> **Note:** Add your screen recordings to `assets/demos/` with the filenames below, or replace them with your own GIFs/screenshots.

### 🎨 QR Studio — Main Interface
<p align="center">
  <img src="./images/1.png" width="100%" alt="QR Studio main interface and QR generation demonstration" />
</p>

### 🖌️ Artistic QR Generation
<p align="center">
  <img src="./images/2.png" width="100%" alt="Artistic QR generation demonstration" />
</p>



### 📦 3D Model Export
<p align="center">
  <img src="./images/3.png" width="100%" alt="QR Studio 3D model export demonstration" />
</p>

---

## 📖 About the Project

QR Studio is a creative QR code generation platform designed to transform ordinary QR codes into visually appealing digital experiences.

Built using **HTML5**, **CSS3**, **Vanilla JavaScript**, and **Three.js**, the application brings together QR code generation, advanced visual customization, artistic rendering, and interactive 3D modeling in one browser-based environment.

### What Makes QR Studio Different?
- Generate standard QR codes with multiple content templates.
- Customize QR appearance with colors, gradients, patterns, and logos.
- Transform QR codes into artistic visual compositions.
- Explore real-time 3D-extruded QR models.
- Export designs in **PNG**, **SVG**, **STL**, and **GLB** formats.
- Store recent QR creations locally in your browser.

No backend. No registration. Just create, customize, and export.

---

## ✨ Features

### 1. 📱 Multiple QR Content Templates

Generate QR codes for different purposes using dedicated templates:

| Template | Description |
| :--- | :--- |
| 🔗 **URL / Text** | Encode website URLs and plain text (up to 1,500 characters) |
| 📶 **Wi-Fi** | Generate wireless network connection QR codes |
| 👤 **vCard** | Create digital contact cards |
| 📧 **Email** | Generate `mailto:` links with optional subject |
| 📞 **Phone** | Create direct `tel:` telephone links |
| 💬 **WhatsApp** | Generate `wa.me` WhatsApp conversation links |

**Wi-Fi QR Features:**
- Custom network SSID & password configuration
- Security modes: `WPA / WPA2`, `WEP`, and `Open (None)`
- Hidden network toggle

---

### 2. 🎨 Advanced Customization & Branding

Create personalized QR codes that match your visual identity:

- **Color Customization:** Custom foreground & background colors, plus an optional 2-color gradient with a secondary gradient color.
- **QR Pattern Styles:** `Rounded`, `Dots`, `Classy`, `Square`, and `Extra Rounded`.
- **Logo & Branding:** Built-in icon badges (`Link`, `Wi-Fi`, `Star`, `Heart`, `Code`) or custom logo image upload.
- **Frame Customization:** Toggle the QR frame/baseplate and customize the caption text.
- **Contrast Validation:** Automatic WCAG-based luminance check warns when foreground and background contrast is too low.

---

### 3. 🧊 Real-Time 3D QR Generation

Experience QR codes in three dimensions using **Three.js**:

- **Interactive 3D Viewport:** Real-time rendering with orbit controls, zoom, and optional auto-rotation.
- **Extrusion Depth:** Adjust QR module height from `0.4x` to `3.0x`.
- **3D Material Presets:**

| Material | Description |
| :--- | :--- |
| **Matte** | Clean, smooth, non-reflective finish |
| **Metallic** | Reflective metallic appearance |
| **Glossy Neon** | Vibrant and glossy visual effect |

- **3D Keychain Support:** Optional extruded keychain loop tab on the baseplate, ready for **STL** and **GLB** export.

---

### 4. 🖼️ Artistic QR Generator

Turn conventional QR codes into creative visual artwork using procedural illustrations blended with high-error-correction (`H`) QR modules.

| Style | Description |
| :--- | :--- |
| **Portrait Silhouette** | Artistic portrait-inspired compositions |
| **Botanical Blooms** | Nature-inspired floral artwork |
| **Ink Waves** | Abstract flowing ink patterns |
| **Geometric Shards** | Modern geometric visual compositions |

- Upload your own custom background image.
- Adjust **Art opacity** and **Dot contrast** sliders.
- Preview in both **2D** and **3D** modes.

> **Note:** Artistic designs may affect scanning reliability. Always test the final QR code with multiple scanning devices before publishing or printing.

---

### 5. 📦 Multi-Format Export System

| Format | Description | Use Case |
| :--- | :--- | :--- |
| **PNG** | Raster image export | Digital sharing and graphics |
| **SVG** | Scalable vector export | Printing and design workflows |
| **STL** | 3D geometry export | 3D printing |
| **GLB** | 3D model export | 3D visualization and sharing |

- One-click **Copy PNG** directly to the clipboard.

---

### 6. 🕘 Recent QR History

- Automatically stores up to **6 recent QR creations** in browser `localStorage`.
- One-click restore to reload previous QR codes and colors, plus a **Clear** button.

---

## 🛠️ Technology Stack

| Technology | Purpose |
| :--- | :--- |
| **HTML5** | Application structure |
| **CSS3** | Responsive interface and styling |
| **Vanilla JavaScript** | Application logic and interactions |
| **Three.js** | 3D rendering and visualization |
| **qr-code-styling** | Customizable 2D QR rendering |
| **qrcode-generator** | QR matrix generation |
| **OrbitControls** | Interactive 3D navigation |
| **STLExporter** | 3D `.stl` export |
| **GLTFExporter** | 3D `.glb` model export |
| **Google Fonts** | Typography (`DM Sans` & `Space Grotesk`) |

---

## 📂 Project Structure

```text
qr-studio/
├── assets/
│   └── demos/             # Optional demo GIFs / screenshots
├── index.html             # Page layout, template tabs, UI controls, and CDN scripts
├── style.css              # Responsive dark-glass interface, controls, and 3D viewport styling
├── script.js              # QR templates, artistic canvas, Three.js 3D builder, exports & history
└── README.md              # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- A modern web browser
- An internet connection (external libraries and Google Fonts are loaded via CDN)
- A code editor such as Visual Studio Code (optional)

### Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR-USERNAME/qr-studio.git
   ```
2. **Navigate to the project:**
   ```bash
   cd qr-studio
   ```
3. **Run the application:**
   - Open `index.html` directly in your browser, use the **VS Code Live Server** extension, or start a local server:
     ```bash
     python -m http.server 8000
     ```
   - Then open `http://localhost:8000`.

---

## 🎯 How to Use QR Studio

1. **Choose a Template:** Select `URL / Text`, `Wi-Fi`, `vCard`, or `Contact`.
2. **Enter Your Content:** Provide the information you want to encode.
3. **Customize Your Design:** Adjust colors, gradients, patterns, center badge/logo, and frame caption.
4. **Explore Artistic Mode:** Generate random artwork or upload your own background image.
5. **Enable 3D Mode:** View your QR code as an extruded 3D model, pick a material finish, and toggle the keychain hole if desired.
6. **Export Your Creation:** Download as **PNG**, **SVG**, **STL**, or **GLB**, or copy the PNG to your clipboard.

> **Pro Tip:** Test your QR code before printing or publishing, especially when using custom logos, artistic backgrounds, or gradient colors.

---

## 💡 Use Cases

| Category | Application |
| :--- | :--- |
| 🏢 **Business** | Branded QR codes for marketing and promotions |
| 🎨 **Design** | Artistic QR codes for posters and creative projects |
| 📇 **Networking** | Digital contact cards (vCard) |
| 🏨 **Hospitality** | Wi-Fi connection QR codes |
| 📦 **Packaging** | QR codes for product packaging |
| 🖨️ **3D Printing** | Custom QR keychains and 3D models |
| 🌐 **Digital Media** | Website and portfolio QR codes |
| 🎁 **Personal Projects** | Personalized QR gifts and designs |

---

## 🔒 Privacy & Architecture

- No backend server or account registration required.
- QR generation runs directly in the browser.
- Recent QR history is stored locally in browser `localStorage`.

> **Important:** External libraries are loaded through third-party CDNs. Avoid encoding confidential information into QR codes intended for public distribution.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork this repository.
2. Create a new feature branch.
3. Implement and test your changes.
4. Submit a pull request with a clear description.

---

## 📜 License

© 2026 QR Studio. Free to use and customize. Third-party libraries remain subject to their respective licenses.

---

<p align="center">
  <img src="https://img.shields.io/badge/Made_with-❤️-FF4B6E?style=for-the-badge" alt="Made with love" />
</p>

<h2 align="center">✨ QR Studio</h2>

<p align="center">
  <strong>Where Creativity Meets Connectivity.</strong><br />
  Generate. Customize. Visualize. Create.<br /><br />
  <a href="https://qr-genarator-taz.netlify.app/">🚀 Explore QR Studio</a>
</p>

<p align="center">
  Built with ❤️ using HTML, CSS, JavaScript &amp; Three.js.
</p>
