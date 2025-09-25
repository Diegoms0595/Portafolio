import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Scene, Camera, and Renderer setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 10;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. Add OrbitControls for camera interaction
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Provides a smoother, more realistic feel

// 3. The Animation Loop (now with controls.update())
function animate() {
  requestAnimationFrame(animate);

  // Update the controls in every frame
  controls.update();

  renderer.render(scene, camera);
}
animate();

// 4. Handle Window Resizing
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 5. Load the data and create constellation objects
async function loadDataAndCreateConstellation() {
  const response = await fetch('./data.json');
  const data = await response.json();

  const skillMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff });
  const projectMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x808080 });

  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 32);
    const skillMesh = new THREE.Mesh(skillGeometry, skillMaterial);
    skillMesh.position.copy(skillPosition);
    scene.add(skillMesh);

    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 32);
      const projectMesh = new THREE.Mesh(projectGeometry, projectMaterial);
      projectMesh.position.copy(projectPosition);
      scene.add(projectMesh);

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