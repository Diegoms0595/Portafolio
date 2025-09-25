# 🌌 Interactive Portfolio - Diego Mier

An interactive web developer portfolio featuring Three.js constellation animations and responsive design.

## 🚀 Live Demo

Visit the live portfolio: [https://diegoms0595.github.io/Portafolio/](https://diegoms0595.github.io/Portafolio/)

## ✨ Features

- **Interactive 3D Background**: Dynamic constellation animation built with Three.js
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Smooth Animations**: CSS transitions and transforms for elegant user interactions
- **Clean UI/UX**: Professional design with glassmorphism effects
- **Contact Integration**: Direct links to email, GitHub, and CV download
- **Fast Loading**: Optimized assets and efficient code structure

## 🛠️ Technologies Used

### Frontend
- **HTML5**: Semantic markup structure
- **CSS3**: Advanced styling with custom properties and animations
- **JavaScript (ES6+)**: Latest JavaScript features and modules
- **Three.js**: 3D graphics and interactive animations

### Tools & Services
- **Git & GitHub**: Version control and hosting
- **GitHub Pages**: Static site deployment
- **VS Code**: Development environment

## 📁 Project Structure

```
Portafolio/
├── assets/
│   └── pp.jpg              # Profile picture
├── logos/                  # Technology logos
│   ├── css.png
│   ├── html.png
│   ├── js.png
│   ├── python.png
│   ├── react.png
│   └── php.png
├── index.html              # Main HTML file
├── style.css               # Main stylesheet
├── main.js                 # Three.js constellation animation
├── cv.pdf                  # Resume/CV file
├── data.json              # Project data (if applicable)
└── README.md              # This file
```

## 🎨 Design Features

### Color Palette
- **Primary**: Cyan glow (`#00ffff`)
- **Background**: Deep space black (`#00000a`)
- **Text**: Light gray (`#f0f0f0`)
- **Accents**: Translucent panels with glassmorphism

### Typography
- **Primary Font**: Roboto (Google Fonts)
- **Weights**: 300 (Light), 400 (Normal), 700 (Bold)
- **Special**: Monospace for technical elements

## 🚀 Getting Started

### Prerequisites
- A web browser (Chrome, Firefox, Safari, Edge)
- Basic understanding of HTML, CSS, and JavaScript (for modifications)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Diegoms0595/Portafolio.git
   cd Portafolio
   ```

2. **Open locally**
   
   **Option A: Using Python (Recommended)**
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`

   **Option B: Using Node.js**
   ```bash
   npx http-server
   ```

   **Option C: Using VS Code**
   - Install "Live Server" extension
   - Right-click on `index.html` → "Open with Live Server"

3. **Start customizing!**

## ⚙️ Customization Guide

### Personal Information
Edit the following in `index.html`:
```html
<h1>Your Name</h1>
<p class="subtitle">Your Title</p>
<p class="intro">Your introduction...</p>
```

### Contact Links
Update contact information:
```html
<span id="email-address">your-email@domain.com</span>
<a href="https://github.com/yourusername" target="_blank">GitHub</a>
```

### Styling
Modify colors in `style.css`:
```css
:root {
    --primary-glow-color: rgba(0, 255, 255, 0.7);
    --primary-text-color: #f0f0f0;
    --background-color: #00000a;
}
```

### 3D Animation
Adjust constellation parameters in `main.js`:
- Particle count
- Movement speed
- Connection distance
- Colors and opacity

## 📱 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ⚠️ Internet Explorer: Not supported (uses ES6+ JavaScript features)

## 🔧 Performance Optimization

- **Three.js**: Uses efficient particle systems and WebGL rendering
- **CSS**: Hardware-accelerated animations with `transform` and `opacity`
- **Images**: Optimized file sizes without quality loss
- **Loading**: Minimal dependencies and fast CDN delivery

## 📋 Development Roadmap

- [ ] Add project showcase section
- [ ] Implement dark/light theme toggle
- [ ] Add blog/articles section
- [ ] Integrate with CMS for dynamic content
- [ ] Add multi-language support
- [ ] Implement contact form with backend

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact

**Diego Mier**
- Email: diegomisa95@gmail.com
- GitHub: [@Diegoms0595](https://github.com/Diegoms0595)
- Portfolio: [https://diegoms0595.github.io/Portafolio/](https://diegoms0595.github.io/Portafolio/)

## 🙏 Acknowledgments

- [Three.js](https://threejs.org/) - Amazing 3D graphics library
- [Google Fonts](https://fonts.google.com/) - Beautiful typography
- [GitHub Pages](https://pages.github.com/) - Free hosting platform
- Design inspiration from contemporary portfolio trends

---

⭐ **If you found this project helpful, please give it a star!** ⭐