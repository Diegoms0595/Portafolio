// Confirmation message to ensure the file is running correctly.
console.log("main.js is running successfully.");

// Import the necessary modules from Three.js using the names defined in the importmap.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- 1. BASIC SCENE SETUP ---

// Create the scene, which will hold all objects, cameras, and lights.
const scene = new THREE.Scene();

// Create the perspective camera.
// Parameters: FOV (Field of View), aspect ratio, near clipping plane, far clipping plane.
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
// Position the camera back so we can see the scene.
camera.position.z = 15;

// Create the WebGL renderer, which will draw the scene on the canvas.
const renderer = new THREE.WebGLRenderer({ antialias: true });
// Set the renderer size to match the window dimensions.
renderer.setSize(window.innerWidth, window.innerHeight);
// Append the renderer's canvas element to the HTML document's body.
document.body.appendChild(renderer.domElement);

// --- 2. RENDERER FOR HTML LABELS (CSS2D) ---

// This renderer is overlaid on top of the 3D renderer and is used to display HTML elements (our text labels).
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
// Position it absolutely to cover the entire screen.
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
// Also append it to the document's body.
document.body.appendChild(labelRenderer.domElement);

// --- 3. CAMERA CONTROLS ---

// OrbitControls allows the user to rotate, zoom, and pan the camera with the mouse.
const controls = new OrbitControls(camera, labelRenderer.domElement); // Important: Use labelRenderer's element to prevent event conflicts.
controls.enableDamping = true; // Adds a smooth inertia to camera movements.

// --- 4. ANIMATION LOOP ---

// This function is called recursively on every frame to update the scene.
function animate() {
  // Request that the browser calls 'animate' on the next frame.
  requestAnimationFrame(animate);

  // Update the camera controls (processes the inertia from 'damping').
  controls.update();

  // Draw the 3D scene from the camera's perspective.
  renderer.render(scene, camera);
  // Draw the 2D labels.
  labelRenderer.render(scene, camera);
}
// Start the animation loop.
animate();

// --- 5. WINDOW RESIZE HANDLING ---

// Executes every time the user resizes the browser window.
window.addEventListener('resize', () => {
  // Update the camera's aspect ratio.
  camera.aspect = window.innerWidth / window.innerHeight;
  // Update the camera's projection matrix (necessary after changing 'aspect').
  camera.updateProjectionMatrix();
  // Adjust the size of both renderers to the new window size.
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 6. CONSTELLATION CREATION ---

// An async function to load the data and build the 3D objects.
async function createConstellation() {
  // Fetch the data file and wait for it to download.
  const response = await fetch('./data.json');
  // Convert the response into a JSON object.
  const data = await response.json();

  // Define the materials for our objects.
  const skillMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff }); // Cyan for skills
  const projectMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff }); // White for projects
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x444444 }); // Dark grey for lines

  // Iterate over each 'skill' in our data.
  data.skills.forEach(skill => {
    // Position of the skill.
    const skillPosition = new THREE.Vector3(...skill.position);

    // Create the geometry (shape) for the sphere.
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 16);
    // Create the mesh (3D object) by combining the geometry and material.
    const skillSphere = new THREE.Mesh(skillGeometry, skillMaterial);
    // Assign the position to the sphere.
    skillSphere.position.copy(skillPosition);
    // Add the sphere to the scene.
    scene.add(skillSphere);

    // Create the HTML div for the label.
    const skillDiv = document.createElement('div');
    skillDiv.className = 'label';
    skillDiv.textContent = skill.name;
    // Create the 2D object and position it.
    const skillLabel = new CSS2DObject(skillDiv);
    skillLabel.position.copy(skillPosition);
    // Add the label to the scene.
    scene.add(skillLabel);

    // Iterate over each 'project' associated with this skill.
    skill.projects.forEach(project => {
      // Position of the project.
      const projectPosition = new THREE.Vector3(...project.position);

      // Create the sphere for the project.
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 16);
      const projectSphere = new THREE.Mesh(projectGeometry, projectMaterial);
      projectSphere.position.copy(projectPosition);
      scene.add(projectSphere);
      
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

// Call the function to start the entire process.
createConstellation();