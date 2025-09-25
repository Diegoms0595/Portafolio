// Confirmation message to ensure the file is running correctly.
console.log("main.js is running successfully.");

// Import the necessary modules from Three.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'; // We are back to using this for labels
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// --- 1. BASIC SCENE SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

// --- 2. RENDERER CONFIGURATION ---
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// --- 3. CSS2D RENDERER FOR LABELS (This is separate from the main renderer) ---
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
labelRenderer.domElement.style.pointerEvents = 'none'; // Make it so labels don't block mouse interactions
document.body.appendChild(labelRenderer.domElement);

// --- 4. CONTROLS ---
const controls = new OrbitControls(camera, renderer.domElement); // Controls use the main renderer
controls.enableDamping = true;
// NO MORE autoRotate

// --- 5. POST-PROCESSING (BLOOM EFFECT) SETUP ---
const renderPass = new RenderPass(scene, camera);

const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.7,  // strength
    0.4,  // radius
    0.85  // threshold
);

const outputPass = new OutputPass();

const composer = new EffectComposer(renderer);
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// --- 6. ANIMATION LOOP ---
function animate() {
  requestAnimationFrame(animate);
  controls.update();

  // Render the 3D scene with the bloom effect
  composer.render();
  
  // Render the 2D labels on top, in their own separate pass
  labelRenderer.render(scene, camera);
}
animate();

// --- 7. RESIZE HANDLING ---
window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  composer.setSize(width, height);
  labelRenderer.setSize(width, height); // Also resize the label renderer
});

// --- 8. CONSTELLATION CREATION ---
async function createConstellation() {
  const response = await fetch('./data.json');
  const data = await response.json();

  const skillMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ffff,
    emissive: 0x00ffff,
    emissiveIntensity: 5
  });
  
  const projectMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 2
  });

  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x444444 });

  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 16);
    const skillSphere = new THREE.Mesh(skillGeometry, skillMaterial);
    skillSphere.position.copy(skillPosition);
    scene.add(skillSphere);

    // BACK TO HTML LABELS that are clean and work
    const skillDiv = document.createElement('div');
    skillDiv.className = 'label'; // Make sure your HTML has .label style
    skillDiv.textContent = skill.name;
    const skillLabel = new CSS2DObject(skillDiv);
    skillLabel.position.copy(skillPosition);
    scene.add(skillLabel);

    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 16);
      const projectSphere = new THREE.Mesh(projectGeometry, projectMaterial);
      projectSphere.position.copy(projectPosition);
      scene.add(projectSphere);
      
      const projectDiv = document.createElement('div');
      projectDiv.className = 'label';
      projectDiv.textContent = project.name;
      const projectLabel = new CSS2DObject(projectDiv);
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