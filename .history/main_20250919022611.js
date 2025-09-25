// Confirmation message to ensure the file is running successfully.
console.log("main.js is running successfully.");

// Import the necessary modules from Three.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- 1. BASIC SCENE SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

// --- 2. RENDERER CONFIGURATION ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// --- 3. CSS2D RENDERER FOR LABELS ---
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
labelRenderer.domElement.style.pointerEvents = 'none';
document.body.appendChild(labelRenderer.domElement);

// --- 4. CONTROLS ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;

// --- 5. ANIMATION LOOP ---
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}
animate();

// --- 6. RESIZE HANDLING ---
window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  labelRenderer.setSize(width, height);
});

// --- 7. HELPER FUNCTION TO CREATE A GLOW TEXTURE ---
function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width / 2
    );
    gradient.addColorStop(0.1, 'rgba(255, 255, 255, 0.9)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    return new THREE.CanvasTexture(canvas);
}

// --- 8. CONSTELLATION CREATION ---
async function createConstellation() {
  const starVertices = [];
  for (let i = 0; i < 5000; i++) {
      const x = THREE.MathUtils.randFloatSpread(200);
      const y = THREE.MathUtils.randFloatSpread(200);
      const z = THREE.MathUtils.randFloatSpread(200);
      starVertices.push(x, y, z);
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
  const starMaterial = new THREE.PointsMaterial({ color: 0x888888, size: 0.1 });
  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

  const response = await fetch('./data.json');
  const data = await response.json();

  const glowTexture = createGlowTexture();
  const skillMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff });
  const projectMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x444444 });

  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);
    
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 16);
    const skillSphere = new THREE.Mesh(skillGeometry, skillMaterial);
    skillSphere.position.copy(skillPosition);
    scene.add(skillSphere);

    const glowMaterial = new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0x00ffff,
        blending: THREE.AdditiveBlending,
        transparent: true
    });
    const glowSprite = new THREE.Sprite(glowMaterial);
    glowSprite.scale.set(2.5, 2.5, 1);
    glowSprite.position.copy(skillPosition);
    scene.add(glowSprite);

    // ** NEW LOGIC: Create an image element for the logo **
    const logoContainer = document.createElement('div');
    logoContainer.className = 'logo-container';
    
    const logoImg = document.createElement('img');
    logoImg.className = 'logo-image';
    logoImg.src = skill.logo; // Use the path from data.json

    logoContainer.appendChild(logoImg);
    const skillLabel = new CSS2DObject(logoContainer);
    skillLabel.position.copy(skillPosition);
    scene.add(skillLabel);

    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);

      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 16);
      const projectSphere = new THREE.Mesh(projectGeometry, projectMaterial);
      projectSphere.position.copy(projectPosition);
      scene.add(projectSphere);

      const projectGlowMaterial = new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffffff,
        blending: THREE.AdditiveBlending,
        transparent: true
      });
      const projectGlowSprite = new THREE.Sprite(projectGlowMaterial);
      projectGlowSprite.scale.set(1.5, 1.5, 1);
      projectGlowSprite.position.copy(projectPosition);
      scene.add(projectGlowSprite);
      
      // ** NEW LOGIC: Create an image element for the logo **
      const projectLogoContainer = document.createElement('div');
      projectLogoContainer.className = 'logo-container';
      
      const projectLogoImg = document.createElement('img');
      projectLogoImg.className = 'logo-image';
      projectLogoImg.src = project.logo; // Use the path from data.json

      projectLogoContainer.appendChild(projectLogoImg);
      const projectLabel = new CSS2DObject(projectLogoContainer);
      projectLabel.position.copy(projectPosition);
      scene.add(projectLabel);

      const points = [skillPosition, projectPosition];
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeometry, lineMaterial);
      scene.add(line);
    });
  });
}

createConstellation();