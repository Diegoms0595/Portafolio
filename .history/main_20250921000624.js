// Busca esta función en tu main.js y modifica los bucles de su interior
async function loadDataAndCreateConstellation() {
  const response = await fetch('./data.json');
  const data = await response.json();
  
  // Material para las líneas
  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x808080 });

  // Textura para cargar imágenes
  const textureLoader = new THREE.TextureLoader();

  // ----- INICIO DE LA MODIFICACIÓN -----

  // Procesa cada HABILIDAD (skill)
  data.skills.forEach(skill => {
    const skillPosition = new THREE.Vector3(...skill.position);

    // Si la habilidad tiene un logo, cárgalo
    if (skill.logo) {
      textureLoader.load(skill.logo, (texture) => {
        // Define el tamaño visual MÁXIMO para los logos de habilidades
        const logoMaxSize = 1.2; 
        const aspectRatio = texture.image.width / texture.image.height;

        const geometry = new THREE.PlaneGeometry(
          aspectRatio >= 1 ? logoMaxSize : logoMaxSize * aspectRatio,
          aspectRatio < 1 ? logoMaxSize : logoMaxSize / aspectRatio
        );

        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true // ¡Importante para que el fondo de los PNG sea transparente!
        });

        const logoMesh = new THREE.Mesh(geometry, material);
        logoMesh.position.copy(skillPosition);
        scene.add(logoMesh);
      });
    }

    // Código para crear las etiquetas de texto (esto no cambia)
    const skillLabelDiv = document.createElement('div');
    skillLabelDiv.className = 'label';
    skillLabelDiv.textContent = skill.name;
    const skillLabel = new CSS2DObject(skillLabelDiv);
    skillLabel.position.copy(skillPosition);
    scene.add(skillLabel);


    // Procesa cada PROYECTO dentro de la habilidad
    skill.projects.forEach(project => {
      const projectPosition = new THREE.Vector3(...project.position);

      // Si el proyecto tiene un logo, cárgalo
      if (project.logo) {
        textureLoader.load(project.logo, (texture) => {
          // Define el tamaño visual MÁXIMO para los logos de proyectos
          const logoMaxSize = 0.8; 
          const aspectRatio = texture.image.width / texture.image.height;

          const geometry = new THREE.PlaneGeometry(
            aspectRatio >= 1 ? logoMaxSize : logoMaxSize * aspectRatio,
            aspectRatio < 1 ? logoMaxSize : logoMaxSize / aspectRatio
          );

          const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true
          });

          const logoMesh = new THREE.Mesh(geometry, material);
          logoMesh.position.copy(projectPosition);
          scene.add(logoMesh);
        });
      } else {
        // Si no tiene logo, dibuja una esfera pequeña como antes
        const geometry = new THREE.SphereGeometry(0.1, 16, 16);
        const material = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 });
        const sphereMesh = new THREE.Mesh(geometry, material);
        sphereMesh.position.copy(projectPosition);
        scene.add(sphereMesh);
      }

      // Código para crear las etiquetas y las líneas (esto no cambia)
      const projectLabelDiv = document.createElement('div');
      projectLabelDiv.className = 'label';
      projectLabelDiv.textContent = project.name;
      const projectLabel = new CSS2DObject(projectLabelDiv);
      projectLabel.position.copy(projectPosition);
      scene.add(projectLabel);

      const points = [skillPosition, projectPosition];
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(lineGeometry, lineMaterial);
      scene.add(line);
    });
  });

  // ----- FIN DE LA MODIFICACIÓN -----
}

// Llama a la función
loadDataAndCreateConstellation();