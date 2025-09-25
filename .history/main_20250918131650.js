import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- Scene, Camera, and Renderer setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 10;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Add CSS2DRenderer for text labels
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
document.body.appendChild(labelRenderer.domElement);

// --- OrbitControls for camera interaction ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// --- The Animation Loop ---
function animate() {
  requestAnimationFrame(animate);

  controls.update();

  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}
animate();

// --- Handle Window Resizing ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Load the data and create constellation objects ---
async function loadDataAndCreateConstellation() {
  const response = await fetch('./data.json');
  const data = await response.json();

  const skillMaterial = new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 1 });
  const projectMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.5 });
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x808080 });

  // Add a light source for the emissive materials to be visible
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
  scene.add(ambientLight);

  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);

    // Create a point light for the glowing effect
    const pointLight = new THREE.PointLight(0x00ffff, 10, 5);
    pointLight.position.copy(skillPosition);
    scene.add(pointLight);

    // Create the skill sphere
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 32);
    const skillMesh = new THREE.Mesh(skillGeometry, skillMaterial);
    skillMesh.position.copy(skillPosition);
    scene.add(skillMesh);
    
    // Create the text label for the skill
    const skillLabelDiv = document.createElement('div');
    skillLabelDiv.className = 'label';
    skillLabelDiv.textContent = skill.name;
    const skillLabel = new CSS2DObject(skillLabelDiv);
    skillLabel.position.copy(skillPosition);
    scene.add(skillLabel);

    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);

      // Create a point light for the glowing effect on projects
      const projectPointLight = new THREE.PointLight(0xffffff, 5, 2);
      projectPointLight.position.copy(projectPosition);
      scene.add(projectPointLight);

      // Create the project sphere
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 32);
      const projectMesh = new THREE.Mesh(projectGeometry, projectMaterial);
      projectMesh.position.copy(projectPosition);
      scene.add(projectMesh);

      // Create the text label for the project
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