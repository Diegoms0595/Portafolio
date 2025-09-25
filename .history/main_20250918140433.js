// Confirmation message to ensure the file is running correctly.
console.log("main.js is running successfully.");

// Import the necessary modules from Three.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- NEW IMPORTS FOR POST-PROCESSING ---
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

// --- 3. CSS2D RENDERER FOR LABELS ---
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
document.body.appendChild(labelRenderer.domElement);

// --- 4. CONTROLS ---
const controls = new OrbitControls(camera, labelRenderer.domElement);
controls.enableDamping = true;

// --- 5. POST-PROCESSING (BLOOM EFFECT) SETUP ---

// Create the main pass that renders the scene
const renderPass = new RenderPass(scene, camera);

// Create the bloom pass for the glow effect
const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.5, // strength
    0.4, // radius
    0.85 // threshold
);

// Create the output pass to render the final result
const outputPass = new OutputPass();

// Create the Effect Composer and add the passes in order
const composer = new EffectComposer(renderer);
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);


// --- 6. ANIMATION LOOP ---
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  // ** NEW: Use the composer to render instead of the renderer **
  composer.render();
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
  // ** NEW: The composer also needs to be resized **
  composer.setSize(width, height);
  labelRenderer.setSize(width, height);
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
    emissiveIntensity: 3
  });

  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x333333, transparent: true, opacity: 0.5 });

  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 16);
    const skillSphere = new THREE.Mesh(skillGeometry, skillMaterial);
    skillSphere.position.copy(skillPosition);
    scene.add(skillSphere);

    const skillDiv = document.createElement('div');
    skillDiv.className = 'label';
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