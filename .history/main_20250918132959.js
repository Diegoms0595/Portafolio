// Confirmation message to check if this file is running
console.log("main.js is running");

// We now use import statements with type="module" in the HTML
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- Scene, Camera, and Renderer setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 10;

// The WebGLRenderer is the main engine for rendering the 3D scene
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// The CSS2DRenderer is used to render 2D HTML elements on top of the 3D scene
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
document.body.appendChild(labelRenderer.domElement);

// --- OrbitControls for camera interaction ---
// This allows the user to control the camera with the mouse
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Provides a smoother, more realistic feel

// --- The Animation Loop ---
// This function is called every frame to update and render the scene
function animate() {
  // Check if the animation loop is running
  console.log("animating..."); 

  requestAnimationFrame(animate);

  // Update the controls in every frame to process user input
  controls.update();

  // Render the 3D scene
  renderer.render(scene, camera);
  // Render the 2D labels
  labelRenderer.render(scene, camera);
}
animate();

// --- Handle Window Resizing ---
// This ensures the scene resizes to fit the browser window
window.addEventListener('resize', () => {
  // Update the camera's aspect ratio
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  // Update the renderers' size
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Load the data and create constellation objects ---
// This async function fetches the JSON data and builds the constellation
async function loadDataAndCreateConstellation() {
  // Fetch the data from the JSON file
  const response = await fetch('./data.json');
  const data = await response.json();

  // Define the materials for our objects with emissive properties for the glow effect
  const skillMaterial = new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 5 });
  const projectMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 });
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x808080 });

  // Add a light source to make the emissive materials visible
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  // Iterate over each skill to create its sphere, light, and label
  data.skills.forEach(skill => {
    // Get the position from the JSON
    const skillPosition = new THREE.Vector3(...skill.position);

    // Create a point light for the glowing effect
    const pointLight = new THREE.PointLight(0x00ffff, 200, 5);
    pointLight.position.copy(skillPosition);
    scene.add(pointLight);

    // Create the skill sphere
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 32);
    const skillMesh = new THREE.Mesh(skillGeometry, skillMaterial);
    skillMesh.position.copy(skillPosition);
    scene.add(skillMesh);
    
    // Create the 2D text label for the skill
    const skillLabelDiv = document.createElement('div');
    skillLabelDiv.className = 'label';
    skillLabelDiv.textContent = skill.name;
    const skillLabel = new CSS2DObject(skillLabelDiv);
    skillLabel.position.copy(skillPosition);
    scene.add(skillLabel);

    // Iterate over each project linked to the skill
    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);

      // Create a point light for the glowing effect on projects
      const projectPointLight = new THREE.PointLight(0xffffff, 50, 2);
      projectPointLight.position.copy(projectPosition);
      scene.add(projectPointLight);

      // Create the project sphere
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 32);
      const projectMesh = new THREE.Mesh(projectGeometry, projectMaterial);
      projectMesh.position.copy(projectPosition);
      scene.add(projectMesh);

      const projectLabelDiv = document.createElement('div');
      projectLabelDiv.className = 'label';
      projectLabelDiv.textContent = project.name;
      const projectLabel = new CSS2DObject(projectLabelDiv);
      projectLabel.position.copy(projectPosition);
      scene.add(projectLabel);

      // Create a line connecting the skill and project points
      const points = [];
      points.push(skillPosition);
      points.push(projectPosition);

      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeometry, lineMaterial);
      scene.add(line);
    });
  });
}

loadDataAndCreateConstellation();