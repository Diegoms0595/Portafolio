// Confirmation message to ensure the file is running correctly.
console.log("main.js is running successfully.");

// Import the necessary modules from Three.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// --- Layers for selective bloom ---
const BLOOM_LAYER = 1;
const bloomLayer = new THREE.Layers();
bloomLayer.set(BLOOM_LAYER);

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

// --- 3. CONTROLS ---
const controls = new OrbitControls(camera, renderer.domElement); // Controls now use the main renderer
controls.enableDamping = true;
controls.autoRotate = true; // Added a slow rotation for a more dynamic feel
controls.autoRotateSpeed = 0.5;

// --- 4. POST-PROCESSING (BLOOM EFFECT) SETUP ---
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

// --- 5. ANIMATION LOOP ---
const darkMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
const materials = {};

function darkenNonBloomed(obj) {
    if ((obj.isMesh || obj.isLine || obj.isSprite) && bloomLayer.test(obj.layers) === false) {
        materials[obj.uuid] = obj.material;
        obj.material = darkMaterial;
    }
}

function restoreMaterial(obj) {
    if ((obj.isMesh || obj.isLine || obj.isSprite) && materials[obj.uuid]) {
        obj.material = materials[obj.uuid];
        delete materials[obj.uuid];
    }
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  
  // Isolate bloom effect
  scene.traverse(darkenNonBloomed);
  composer.render();
  scene.traverse(restoreMaterial);
}
animate();

// --- 6. RESIZE HANDLING ---
window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  composer.setSize(width, height);
});

// --- 7. HELPER FUNCTION TO CREATE TEXT SPRITES ---
function createTextSprite(message) {
    const fontface = "Arial";
    const fontsize = 24;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    context.font = `Bold ${fontsize}px ${fontface}`;
    
    // get size data (height depends only on font size)
    const metrics = context.measureText(message);
    const textWidth = metrics.width;

    canvas.width = textWidth + 20; // Add some padding
    canvas.height = fontsize + 20;
    context.font = `Bold ${fontsize}px ${fontface}`;
    context.fillStyle = "rgba(255, 255, 255, 0.95)";
    context.fillText(message, 10, fontsize + 5);

    const texture = new THREE.CanvasTexture(canvas);
    
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(canvas.width / 50, canvas.height / 50, 1.0); // Scale the sprite to a reasonable size
    return sprite;
}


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
    skillSphere.layers.enable(BLOOM_LAYER); // Add sphere to bloom layer
    scene.add(skillSphere);

    // NEW: Create label as a Sprite
    const skillLabel = createTextSprite(skill.name);
    skillLabel.position.set(skillPosition.x, skillPosition.y + 0.5, skillPosition.z); // Position label above the sphere
    scene.add(skillLabel);

    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 16);
      const projectSphere = new THREE.Mesh(projectGeometry, projectMaterial);
      projectSphere.position.copy(projectPosition);
      projectSphere.layers.enable(BLOOM_LAYER); // Add sphere to bloom layer
      scene.add(projectSphere);
      
      // NEW: Create label as a Sprite
      const projectLabel = createTextSprite(project.name);
      projectLabel.position.set(projectPosition.x, projectPosition.y + 0.3, projectPosition.z); // Position label above the sphere
      scene.add(projectLabel);

      const points = [skillPosition, projectPosition];
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeometry, lineMaterial);
      scene.add(line);
    });
  });
}

createConstellation();