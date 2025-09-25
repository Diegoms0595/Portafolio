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
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

// 3. Handle Window Resizing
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

  // Define materials for our spheres and lines
  const skillMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff }); // Cyan color for skills
  const projectMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff }); // White color for projects
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x808080 }); // Gray for lines

  // Iterate over each skill in the JSON data
  data.skills.forEach(skill => {
    // Get the position from the JSON
    const skillPosition = new THREE.Vector3(...skill.position);

    // Create the skill sphere (the main star)
    const skillGeometry = new THREE.SphereGeometry(0.2, 32, 32); // Radius 0.2
    const skillMesh = new THREE.Mesh(skillGeometry, skillMaterial);
    skillMesh.position.copy(skillPosition);
    scene.add(skillMesh);

    // Iterate over each project linked to the skill
    skill.projects.forEach(project => {
      // Get the project's position
      const projectPosition = new THREE.Vector3(...project.position);

      // Create the project sphere
      const projectGeometry = new THREE.SphereGeometry(0.1, 32, 32); // Smaller radius 0.1
      const projectMesh = new THREE.Mesh(projectGeometry, projectMaterial);
      projectMesh.position.copy(projectPosition);
      scene.add(projectMesh);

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