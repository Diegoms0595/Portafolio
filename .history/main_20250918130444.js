import * as THREE from 'three';

// 1. Scene, Camera, and Renderer setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. The Animation Loop
function animate() {
  // Call this function again on the next frame
  requestAnimationFrame(animate);
  
  // This is where all object updates and animations will go
  
  // Render the scene from the camera's perspective
  renderer.render(scene, camera);
}

// Start the animation loop
animate();

// 3. Handle Window Resizing
window.addEventListener('resize', () => {
  // Update the camera's aspect ratio to match the new window size
  camera.aspect = window.innerWidth / window.innerHeight;
  // Update the camera's projection matrix
  camera.updateProjectionMatrix();
  // Update the renderer's size
  renderer.setSize(window.innerWidth, window.innerHeight);
});