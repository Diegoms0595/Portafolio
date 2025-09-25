// Confirmation message to ensure the file is running correctly.
console.log("main.js is running successfully.");

// Import the necessary modules from Three.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- 1. BASIC SCENE SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

// --- 2. RENDERER CONFIGURATION (CRUCIAL CHANGES HERE) ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

// ** NEW: These settings are key for making glow effects (emissive materials) work correctly. **
renderer.toneMapping = THREE.ACESFilmicToneMapping; // A tone mapping that handles bright lights well.
renderer.outputColorSpace = THREE.SRGBColorSpace;    // Ensures colors are displayed correctly on screen.

document.body.appendChild(renderer.domElement);

// --- 3. CSS2D RENDERER FOR LABELS ---
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
document.body.appendChild(labelRenderer.domElement);

// --- 4. CONTROLS ---
const controls = new OrbitControls(camera, labelRenderer.domElement);
controls.enableDamping = true;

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
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 7. CONSTELLATION CREATION ---
async function createConstellation() {
  const response = await fetch('./data.json');
  const data = await response.json();

  // ** NEW: Simplified materials with higher emissive intensity **
  const skillMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ffff,
    emissive: 0x00ffff,       // The color of the glow
    emissiveIntensity: 5      // The POWER of the glow - much higher now
  });
  
  const projectMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 3
  });

  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x333333, transparent: true, opacity: 0.5 });

  // Iterate over each skill
  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);
    
    // Create the skill sphere
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 16);
    const skillSphere = new THREE.Mesh(skillGeometry, skillMaterial);
    skillSphere.position.copy(skillPosition);
    scene.add(skillSphere);

    // Create the skill label
    const skillDiv = document.createElement('div');
    skillDiv.className = 'label';
    skillDiv.textContent = skill.name;
    const skillLabel = new CSS2DObject(skillDiv);
    skillLabel.position.copy(skillPosition);
    scene.add(skillLabel);

    // Iterate over each project
    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);
      
      // Create the project sphere
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 16);
      const projectSphere = new THREE.Mesh(projectGeometry, projectMaterial);
      projectSphere.position.copy(projectPosition);
      scene.add(projectSphere);
      
      // Create the project label
      const projectDiv = document.createElement('div');
      projectDiv.className = 'label';
      projectDiv.textContent = project.name;
      const projectLabel = new CSS2DObject(projectDiv);
      projectLabel.position.copy(projectPosition);
      scene.add(projectLabel);

      // Create the connecting line
      const points = [skillPosition, projectPosition];
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeometry, lineMaterial);
      scene.add(line);
    });
  });
}

createConstellation();