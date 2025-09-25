// Confirmation message to ensure the file is running correctly.
console.log("main.js is running successfully.");

// Import the necessary modules from Three.js using the names defined in the importmap.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- 1. BASIC SCENE SETUP ---

// Create the scene, which will hold all objects, cameras, and lights.
const scene = new THREE.Scene();
// Add a subtle fog effect for depth.
scene.fog = new THREE.FogExp2(0x00000a, 0.08);

// Create the perspective camera.
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
// Position the camera back so we can see the scene.
camera.position.z = 15;

// Create the WebGL renderer.
const renderer = new THREE.WebGLRenderer({ antialias: true });
// Set the renderer size to match the window dimensions.
renderer.setSize(window.innerWidth, window.innerHeight);
// Append the renderer's canvas element to the HTML document's body.
document.body.appendChild(renderer.domElement);

// --- 2. RENDERER FOR HTML LABELS (CSS2D) ---

// This renderer is overlaid on top of the 3D renderer for HTML labels.
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
document.body.appendChild(labelRenderer.domElement);

// --- 3. CAMERA CONTROLS ---

// OrbitControls allows the user to interact with the scene.
const controls = new OrbitControls(camera, labelRenderer.domElement);
controls.enableDamping = true;

// --- 4. ANIMATION LOOP ---

// This function is called recursively on every frame to update the scene.
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}
// Start the animation loop.
animate();

// --- 5. WINDOW RESIZE HANDLING ---

// Executes every time the user resizes the browser window.
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 6. CONSTELLATION CREATION ---

// An async function to load the data and build the 3D objects.
async function createConstellation() {
  // Fetch the data file.
  const response = await fetch('./data.json');
  // Convert the response into a JSON object.
  const data = await response.json();

  // --- NEW: Materials that can emit light ---
  const skillMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ffff,          // Base color
    emissive: 0x00ffff,       // Emissive color (makes it glow)
    emissiveIntensity: 100,     // Strength of the glow
    roughness: 0.5
  });
  
  const projectMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1,
    roughness: 0.5
  });

  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x444444 });

  // --- NEW: Add a general ambient light to the scene ---
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
  scene.add(ambientLight);

  // Iterate over each 'skill' in our data.
  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);

    // Create the sphere mesh for the skill.
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 16);
    const skillSphere = new THREE.Mesh(skillGeometry, skillMaterial);
    skillSphere.position.copy(skillPosition);
    scene.add(skillSphere);

    // --- NEW: Add a point light at the skill's position ---
    const skillLight = new THREE.PointLight(0x00ffff, 40, 10); // Color, Intensity, Distance
    skillLight.position.copy(skillPosition);
    scene.add(skillLight);

    // Create the HTML label for the skill.
    const skillDiv = document.createElement('div');
    skillDiv.className = 'label';
    skillDiv.textContent = skill.name;
    const skillLabel = new CSS2DObject(skillDiv);
    skillLabel.position.copy(skillPosition);
    scene.add(skillLabel);

    // Iterate over each 'project' associated with this skill.
    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);

      // Create the sphere for the project.
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 16);
      const projectSphere = new THREE.Mesh(projectGeometry, projectMaterial);
      projectSphere.position.copy(projectPosition);
      scene.add(projectSphere);
      
      // --- NEW: Add a point light at the project's position ---
      const projectLight = new THREE.PointLight(0xffffff, 20, 5);
      projectLight.position.copy(projectPosition);
      scene.add(projectLight);

      // Create the label for the project.
      const projectDiv = document.createElement('div');
      projectDiv.className = 'label';
      projectDiv.textContent = project.name;
      const projectLabel = new CSS2DObject(projectDiv);
      projectLabel.position.copy(projectPosition);
      scene.add(projectLabel);

      // Create the line connecting the skill and the project.
      const points = [skillPosition, projectPosition];
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeometry, lineMaterial);
      scene.add(line);
    });
  });
}

// Call the function to start the process.
createConstellation();