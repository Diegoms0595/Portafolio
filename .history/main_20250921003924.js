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

// --- FUNCIÓN PRINCIPAL ---
async function createConstellation() {
    try {
        const response = await fetch('./data.json');
        const data = await response.json();

        const glowTexture = createGlowTexture();
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x444444 });
        
        const skillPositions = {};

        // 1. DIBUJAR HABILIDADES PRINCIPALES (las grandes)
        data.skills.forEach(skill => {
            const skillPosition = new THREE.Vector3(...skill.position);
            skillPositions[skill.name] = skillPosition;

            // Esfera y brillo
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

            // Contenedor y logo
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

        // 2. DIBUJAR PROYECTOS (las pequeñas)
        data.projects.forEach(project => {
            const projectPosition = new THREE.Vector3(...project.position);
            
            // Esfera y brillo
            const geometry = new THREE.SphereGeometry(0.1, 32, 16);
            const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.copy(projectPosition);
            scene.add(sphere);
            const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture.clone(), color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true });
            const glowSprite = new THREE.Sprite(glowMaterial);
            glowSprite.scale.set(1.8, 1.8, 1);
            glowSprite.position.copy(projectPosition);
            scene.add(glowSprite);

            // --- LÓGICA DE INTERACTIVIDAD PARA TODOS LOS PROYECTOS ---
            const projectElement = document.createElement('div');
            projectElement.className = 'project-container';

            // El menú hover con la descripción SIEMPRE se crea
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = project.description;
            projectElement.appendChild(tooltip);

            // Si hay logo, se añade la imagen. Si no, se añade el texto.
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

            // Los eventos de click y hover se añaden al contenedor del proyecto
            projectLabel.element.addEventListener('click', () => {
                if (project.url) window.open(project.url, '_blank');
            });
            
            // La línea de conexión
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