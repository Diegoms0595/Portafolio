import * as THREE from 'three';

// 1. Scene, Camera, and Renderer setup (no change here)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. The Animation Loop (no change here)
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

// 3. Handle Window Resizing (no change here)
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 4. Load the data and create constellation objects
async function loadDataAndCreateConstellation() {
  // Use fetch to get the data from the JSON file
  const response = await fetch('./data.json');
  const data = await response.json();

  // Here we will add the code to loop through the data
  // and create the 3D objects for our scene.
  console.log("Data loaded successfully:", data);
}

loadDataAndCreateConstellation();