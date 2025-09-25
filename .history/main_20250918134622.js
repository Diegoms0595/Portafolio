// Mensaje de confirmación para asegurar que el archivo se está ejecutando.
console.log("main.js está funcionando correctamente.");

// Importamos los módulos necesarios de Three.js usando los nombres definidos en el importmap.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// --- 1. CONFIGURACIÓN BÁSICA DE LA ESCENA ---

// Creación de la escena, que contendrá todos los objetos, cámaras y luces.
const scene = new THREE.Scene();

// Creación de la cámara de perspectiva.
// Parámetros: FOV (campo de visión), aspect ratio (relación de aspecto), near (plano cercano), far (plano lejano).
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
// Posicionamos la cámara hacia atrás para poder ver la escena.
camera.position.z = 15;

// Creación del renderizador WebGL, que dibujará la escena en el canvas.
const renderer = new THREE.WebGLRenderer({ antialias: true });
// Establecemos el tamaño del renderizador al tamaño de la ventana.
renderer.setSize(window.innerWidth, window.innerHeight);
// Añadimos el elemento canvas del renderizador al cuerpo del documento HTML.
document.body.appendChild(renderer.domElement);

// --- 2. RENDERIZADOR PARA ETIQUETAS HTML (CSS2D) ---

// Este renderizador se superpone al renderizador 3D y se usa para mostrar elementos HTML (nuestras etiquetas de texto).
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
// Lo posicionamos de forma absoluta para que cubra toda la pantalla.
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0px';
// Lo añadimos también al cuerpo del documento.
document.body.appendChild(labelRenderer.domElement);

// --- 3. CONTROLES DE LA CÁMARA ---

// OrbitControls permite al usuario rotar, hacer zoom y mover la cámara con el ratón.
const controls = new OrbitControls(camera, labelRenderer.domElement); // Importante: usar labelRenderer para que los clics no interfieran.
controls.enableDamping = true; // Añade una suave inercia a los movimientos de la cámara.

// --- 4. BUCLE DE ANIMACIÓN ---

// Esta función se llama recursivamente en cada fotograma para actualizar la escena.
function animate() {
  // Pide al navegador que llame a 'animate' en el próximo fotograma.
  requestAnimationFrame(animate);

  // Actualiza los controles de la cámara (procesa la inercia del 'damping').
  controls.update();

  // Dibuja la escena 3D desde la perspectiva de la cámara.
  renderer.render(scene, camera);
  // Dibuja las etiquetas 2D.
  labelRenderer.render(scene, camera);
}
// Iniciamos el bucle de animación.
animate();

// --- 5. MANEJO DEL REDIMENSIONAMIENTO DE LA VENTANA ---

// Se ejecuta cada vez que el usuario cambia el tamaño de la ventana del navegador.
window.addEventListener('resize', () => {
  // Actualiza la relación de aspecto de la cámara.
  camera.aspect = window.innerWidth / window.innerHeight;
  // Actualiza la matriz de proyección de la cámara (necesario después de cambiar 'aspect').
  camera.updateProjectionMatrix();
  // Ajusta el tamaño de ambos renderizadores al nuevo tamaño de la ventana.
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 6. CREACIÓN DE LA CONSTELACIÓN ---

// Función asíncrona para cargar los datos y construir los objetos 3D.
async function crearConstelacion() {
  // Pide el archivo de datos y espera a que se descargue.
  const response = await fetch('./data.json');
  // Convierte la respuesta en un objeto JSON.
  const data = await response.json();

  // Definimos los materiales para nuestros objetos.
  const materialHabilidad = new THREE.MeshBasicMaterial({ color: 0x00ffff }); // Cian para habilidades
  const materialProyecto = new THREE.MeshBasicMaterial({ color: 0xffffff }); // Blanco para proyectos
  const materialLinea = new THREE.LineBasicMaterial({ color: 0x444444 }); // Gris oscuro para las líneas

  // Recorremos cada 'habilidad' en nuestros datos.
  data.skills.forEach(skill => {
    // Posición de la habilidad.
    const posicionHabilidad = new THREE.Vector3(...skill.position);

    // Creamos la geometría (forma) de la esfera.
    const geometriaHabilidad = new THREE.SphereGeometry(0.2, 32, 16);
    // Creamos la malla (objeto 3D) combinando geometría y material.
    const esferaHabilidad = new THREE.Mesh(geometriaHabilidad, materialHabilidad);
    // Asignamos la posición a la esfera.
    esferaHabilidad.position.copy(posicionHabilidad);
    // Añadimos la esfera a la escena.
    scene.add(esferaHabilidad);

    // Creamos el div HTML para la etiqueta.
    const divHabilidad = document.createElement('div');
    divHabilidad.className = 'label';
    divHabilidad.textContent = skill.name;
    // Creamos el objeto 2D y lo posicionamos.
    const etiquetaHabilidad = new CSS2DObject(divHabilidad);
    etiquetaHabilidad.position.copy(posicionHabilidad);
    // Añadimos la etiqueta a la escena.
    scene.add(etiquetaHabilidad);

    // Recorremos cada 'proyecto' asociado a esta habilidad.
    skill.projects.forEach(project => {
      // Posición del proyecto.
      const posicionProyecto = new THREE.Vector3(...project.position);

      // Creamos la esfera para el proyecto.
      const geometriaProyecto = new THREE.SphereGeometry(0.1, 32, 16);
      const esferaProyecto = new THREE.Mesh(geometriaProyecto, materialProyecto);
      esferaProyecto.position.copy(posicionProyecto);
      scene.add(esferaProyecto);
      
      // Creamos la etiqueta para el proyecto.
      const divProyecto = document.createElement('div');
      divProyecto.className = 'label';
      divProyecto.textContent = project.name;
      const etiquetaProyecto = new CSS2DObject(divProyecto);
      etiquetaProyecto.position.copy(posicionProyecto);
      scene.add(etiquetaProyecto);

      // Creamos la línea que conecta la habilidad con el proyecto.
      const puntos = [posicionHabilidad, posicionProyecto];
      const geometriaLinea = new THREE.BufferGeometry().setFromPoints(puntos);
      const linea = new THREE.Line(geometriaLinea, materialLinea);
      scene.add(linea);
    });
  });
}

// Llamamos a la función para que todo el proceso comience.
crearConstelacion();