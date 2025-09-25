import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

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
// Corregido: pointerEvents se deja en 'auto' para que los elementos HTML puedan recibir clicks.
labelRenderer.domElement.style.pointerEvents = 'auto'; 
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
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    labelRenderer.setSize(width, height);
});

function createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width / 2
    );
    gradient.addColorStop(0.1, 'rgba(255, 255, 255, 0.9)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    return new THREE.CanvasTexture(canvas);
}

async function createConstellation() {
    try {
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

        const response = await fetch('./data.json');
        const data = await response.json();

        const glowTexture = createGlowTexture();
        const skillMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff });
        const projectMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x444444 });

        data.skills.forEach(skill => {
            const skillPosition = new THREE.Vector3(...skill.position);
            
            const skillGeometry = new THREE.SphereGeometry(0.2, 32, 16);
            const skillSphere = new THREE.Mesh(skillGeometry, skillMaterial);
            skillSphere.position.copy(skillPosition);
            scene.add(skillSphere);

            const glowMaterial = new THREE.SpriteMaterial({
                map: glowTexture,
                color: 0x00ffff,
                blending: THREE.AdditiveBlending,
                transparent: true
            });
            const glowSprite = new THREE.Sprite(glowMaterial);
            glowSprite.scale.set(3, 3, 1);
            glowSprite.position.copy(skillPosition);
            scene.add(glowSprite);

            let element;
            if (skill.logo) {
                element = document.createElement('div');
                element.className = 'logo-container';
                const logoImg = document.createElement('img');
                logoImg.className = 'logo-image';
                logoImg.src = skill.logo;
                element.appendChild(logoImg);
            } else {
                element = document.createElement('div');
                element.className = 'label';
                element.textContent = skill.name;
            }
            const skillLabel = new CSS2DObject(element);
            skillLabel.position.set(...skill.position);
            scene.add(skillLabel);

            if (skill.projects) {
                skill.projects.forEach(project => {
                    const projectPosition = new THREE.Vector3(...project.position);

                    const projectGeometry = new THREE.SphereGeometry(0.1, 32, 16);
                    const projectSphere = new THREE.Mesh(projectGeometry, projectMaterial);
                    projectSphere.position.copy(projectPosition);
                    scene.add(projectSphere);

                    const projectGlowMaterial = new THREE.SpriteMaterial({
                        map: glowTexture.clone(),
                        color: 0xffffff,
                        blending: THREE.AdditiveBlending,
                        transparent: true
                    });
                    const projectGlowSprite = new THREE.Sprite(projectGlowMaterial);
                    projectGlowSprite.scale.set(1.8, 1.8, 1);
                    projectGlowSprite.position.copy(projectPosition);
                    scene.add(projectGlowSprite);
                    
                    let projectElement;
                    if (project.logo) {
                        projectElement = document.createElement('div');
                        projectElement.className = 'logo-container';
                        const logoImg = document.createElement('img');
                        logoImg.className = 'logo-image';
                        logoImg.src = project.logo;
                        projectElement.appendChild(logoImg);

                        if (project.description) {
                            const tooltip = document.createElement('div');
                            tooltip.className = 'tooltip';
                            tooltip.textContent = project.description;
                            projectElement.appendChild(tooltip);
                        }

                    } else {
                        projectElement = document.createElement('div');
                        projectElement.className = 'label';
                        projectElement.textContent = project.name;
                    }

                    const projectLabel = new CSS2DObject(projectElement);
                    projectLabel.position.set(...project.position);
                    scene.add(projectLabel);

                    // --- SOLUCIÓN: Los listeners se añaden a 'projectLabel.element' ---
                    // Esto asegura que se apliquen al elemento HTML que realmente ves en pantalla.
                    
                    // Solo añadimos listeners si hay un logo
                    if (project.logo) {
                        if (project.url) {
                            projectLabel.element.addEventListener('click', () => {
                                window.open(project.url, '_blank');
                            });
                        }

                        const tooltip = projectLabel.element.querySelector('.tooltip');
                        if (tooltip) {
                            projectLabel.element.addEventListener('mouseover', () => {
                                tooltip.classList.add('visible');
                            });
                            projectLabel.element.addEventListener('mouseout', () => {
                                tooltip.classList.remove('visible');
                            });
                        }
                    }
                    
                    const points = [skillPosition, projectPosition];
                    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
                    const line = new THREE.Line(lineGeometry, lineMaterial);
                    scene.add(line);
                });
            }
        });
    } catch (error) {
        console.error("Error al construir la constelación:", error);
    }
}

createConstellation();