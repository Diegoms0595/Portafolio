import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- CONFIGURACIÓN BÁSICA ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
labelRenderer.domElement.style.pointerEvents = 'none'; 
document.body.appendChild(labelRenderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0.1, 'rgba(255, 255, 255, 0.9)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
}

// --- INICIO DE LA LÓGICA DE RAYCASTING ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const clickableProjects = []; // Almacenaremos las esferas clickeables aquí

function onMouseClick(event) {
    // Calcula la posición del ratón en coordenadas normalizadas (-1 a +1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = - (event.clientY / window.innerHeight) * 2 + 1;

    // Lanza un rayo desde la cámara a través de la posición del ratón
    raycaster.setFromCamera(mouse, camera);

    // Comprueba qué objetos (de nuestra lista de clickeables) son intersectados por el rayo
    const intersects = raycaster.intersectObjects(clickableProjects);

    if (intersects.length > 0) {
        // Si se hizo clic en una esfera, abre su URL
        const clickedObject = intersects[0].object;
        if (clickedObject.userData.url) {
            window.open(clickedObject.userData.url, '_blank');
        }
    }
}
window.addEventListener('click', onMouseClick);
// --- FIN DE LA LÓGICA DE RAYCASTING ---


async function createConstellation() {
    try {
        const response = await fetch('./data.json');
        const data = await response.json();

        // --- CÓDIGO RESTAURADO (SIN CAMBIOS) ---
        const starVertices = [];
        for (let i = 0; i < 5000; i++) {
            const x = THREE.MathUtils.randFloatSpread(200);
            const y = THREE.MathUtils.randFloatSpread(200);
            const z = THREE.MathUtils.randFloatSpread(200);
            starVertices.push(x, y, z);
        }
        const starGeometry = new THREE.BufferGeometry();
        starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
        const starMaterial = new THREE.PointsMaterial({ color: 0x888888, size: 0.1 });
        const stars = new THREE.Points(starGeometry, starMaterial);
        scene.add(stars);

        const glowTexture = createGlowTexture();
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x444444 });
        
        const skillPositions = {};
        // --- FIN DEL CÓDIGO RESTAURADO ---

        // 1. DIBUJAR HABILIDADES PRINCIPALES (SIN CAMBIOS)
        data.skills.forEach(skill => {
            const skillPosition = new THREE.Vector3(...skill.position);
            skillPositions[skill.name] = skillPosition;

            const geometry = new THREE.SphereGeometry(0.2, 32, 16);
            const material = new THREE.MeshBasicMaterial({ color: 0x00ffff });
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.copy(skillPosition);
            scene.add(sphere);

            const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture, color: 0x00ffff, blending: THREE.AdditiveBlending, transparent: true });
            const glowSprite = new THREE.Sprite(glowMaterial);
            glowSprite.scale.set(3, 3, 1);
            glowSprite.position.copy(skillPosition);
            scene.add(glowSprite);

            const element = document.createElement('div');
            element.className = 'skill-container';
            const logoImg = document.createElement('img');
            logoImg.className = 'logo';
            logoImg.src = skill.logo;
            element.appendChild(logoImg);
            const label = new CSS2DObject(element);
            label.position.copy(skillPosition);
            scene.add(label);
        });

        // 2. DIBUJAR PROYECTOS (MODIFICADO)
        data.projects.forEach(project => {
            const projectPosition = new THREE.Vector3(...project.position);
            
            const geometry = new THREE.SphereGeometry(0.1, 32, 16);
            const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.copy(projectPosition);
            
            // --- MODIFICACIÓN CLAVE ---
            // Guardamos la URL en la esfera misma para que el Raycaster la pueda leer
            sphere.userData = { url: project.url };
            scene.add(sphere);
            clickableProjects.push(sphere); // Añadimos la esfera a nuestra lista de objetos clickeables

            const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture.clone(), color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true });
            const glowSprite = new THREE.Sprite(glowMaterial);
            glowSprite.scale.set(1.8, 1.8, 1);
            glowSprite.position.copy(projectPosition);
            scene.add(glowSprite);

            // --- MODIFICACIÓN CLAVE ---
            // Solo creamos la etiqueta HTML si el proyecto tiene un nombre visible
            if (project.name) {
                const projectElement = document.createElement('div');
                projectElement.className = 'project-container';

                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = project.description;
                projectElement.appendChild(tooltip);

                if (project.logo) {
                    const logoImg = document.createElement('img');
                    logoImg.className = 'logo';
                    logoImg.src = project.logo;
                    projectElement.appendChild(logoImg);
                } else {
                    const nameLabel = document.createElement('div');
                    nameLabel.className = 'text';
                    nameLabel.textContent = project.name;
                    projectElement.appendChild(nameLabel);
                }
                
                const projectLabel = new CSS2DObject(projectElement);
                projectLabel.position.copy(projectPosition);
                scene.add(projectLabel);
            }
            
            const skillPosition = skillPositions[project.skill];
            if (skillPosition) {
                const points = [skillPosition, projectPosition];
                const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
                const line = new THREE.Line(lineGeometry, lineMaterial);
                scene.add(line);
            }
        });

    } catch (error) {
        console.error("Error al construir la constelación:", error);
    }
}

createConstellation();