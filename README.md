
# 📐 Ceramic CAD - Tile Engine

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Three.js](https://img.shields.io/badge/Three.js-3D-black)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8)

**Ceramic CAD** is a high-precision CAD (Computer-Aided Design) web application tailored for interior design and tiling calculations. Inspired by professional tools like *ArchiCAD* and *Ceramic 3D*, this engine runs entirely in the browser, allowing users to draw floor plans, visualize them in 3D, and calculate exact material requirements with tile layouts.

## ✨ Key Features

### 🏗️ Advanced Wall Editing
*   **2D Blueprint Mode:** Draw walls with snap-to-grid and snap-to-node precision.
*   **Curved Walls (Arc):** Convert straight walls into smooth arcs using Bezier-based geometry.
*   **Openings:** Add and configure doors and windows with dynamic "punching" through 3D geometry.
*   **Room Detection:** Automatically detects closed loops to generate floor geometry.

### 🧱 Smart Tiling Engine
*   **Custom Tile Config:** Set tile width, height, gap (grout), and thickness.
*   **Layout Strategies:** Align tiles to Start, Center, or End.
*   **Orientation:** Toggle between Horizontal and Vertical laying.
*   **Waste Calculation:** Automatically calculates cuts and estimates waste percentage.
*   **Independent Surfaces:** Configure each wall and the floor with different materials.

### 👓 3D Visualization
*   **Real-time Rendering:** Instant transition between 2D plan and 3D view.
*   **Procedural Geometry:** Custom mesh generation algorithm (Vertical Strip Slicing) ensures curved walls have perfect UV mapping and smooth bending without triangulation artifacts.
*   **PBR Materials:** Realistic tile textures with grout lines and lighting.

### 📊 Project Estimation
*   **Bill of Materials (BOM):** Generates a detailed summary of required tiles and total area.
*   **Multi-language Support:** Fully localized in English 🇺🇸, Russian 🇷🇺, and Uzbek 🇺🇿.
*   **Mobile First:** Responsive UI with bottom-sheet controls optimized for tablets and phones.

---

## 🛠️ Tech Stack

*   **Core:** React 19, TypeScript
*   **3D Engine:** Three.js (@react-three/fiber is NOT used; pure Three.js implementation for maximum control over geometry)
*   **Styling:** Tailwind CSS
*   **Build Tool:** Vite (implied)
*   **Math:** Custom geometry algorithms for arc interpolation and polygon triangulation.

---

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18 or higher recommended)
*   npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/ceramic-cad.git
    cd ceramic-cad
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Run the development server**
    ```bash
    npm run dev
    ```

4.  Open your browser at `http://localhost:5173` (or the port shown in terminal).

---

## 🎮 How to Use

1.  **Draw Walls:** Click on the grid to place start and end points for walls. Ensure you close the loop to create a room.
2.  **Edit Walls:** Click on a wall to open the **Bottom Sheet** properties panel.
    *   *Bend:* Use the slider to curve the wall.
    *   *Tiles:* Change color, size, and layout.
    *   *Openings:* Add windows or doors.
3.  **3D View:** Toggle the "3D Render" button in the top left to see your creation.
4.  **Estimate:** Click "View Project Estimate" to see how many tiles you need to buy.

---

## 📂 Project Structure

```text
src/
├── components/
│   ├── Blueprint2D.tsx    # Canvas-based 2D editor logic
│   ├── Scene3D.tsx        # Three.js 3D render logic
│   ├── BottomSheet.tsx    # UI for editing properties
│   └── EstimateModal.tsx  # BOM calculation view
├── cadEngine.ts           # Core logic (Graph graph, Geometry math)
├── tileCalculator.ts      # Math for tile counts and cuts
├── types.ts               # TypeScript interfaces
└── App.tsx                # Main entry point
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
