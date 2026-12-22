// Wording for the home page, the landscape controls and the project pages.
// Keys mirror across the three locales. Project titles, summaries and the
// personal story live in projects.js, site.js and translations.js.

// Chrome's own names for the setting. Visitors see the one in their browser's language.
const graphicsSetting = {
  en: 'Use graphics acceleration when available',
  es: 'Usar la aceleración de gráficos cuando esté disponible',
  zh: '使用图形加速功能（如果可用）',
};

const home = {
  en: {
    lead: 'Computer science student working on how machines see when conditions turn bad: through falling snow and in dark water.',
    readCv: 'Read my CV',
    menu: 'Menu',
    close: 'Close',
    skip: 'Skip to content',

    road: {
      label: 'A winter road lined with snow poles, with the mountain Snøhetta behind it. A detector draws a box around each pole it finds.',
      box: 'pole',
      weather: 'Weather',
      clear: 'Clear',
      storm: 'Whiteout',
      found: (n, all) => `${n} of ${all} poles found`,
      sight: (m) => `Visibility ${m} m`,
      about: 'The boxes in this picture are real. A small detector written for this page reads the picture as you watch, and loses the poles when the snow does. The project itself is a different thing: YOLOv8 and RF-DETR models trained on road images from Trøndelag.',
      scores: 'Score on the hidden road camera test set, mAP@50:95',
      bars: [
        { name: 'RF-DETR-B', value: 72.64 },
        { name: 'Tuned YOLOv8 ensemble', value: 67.44 },
        { name: 'YOLOv8n, the starting point', value: 57.99 },
      ],
    },

    shore: 'Trondheim fjord',

    sea: {
      label: 'An underwater drone with a lamp in front of a yellow valve station on the seabed. Move the pointer over the picture, tap it, or use the arrow keys to steer.',
      steer: 'Move over the picture to steer the drone. Arrow keys work too.',
      steerTouch: 'Tap the picture to steer the drone.',
      water: 'Water',
      clear: 'Clear',
      murky: 'Murky',
      sonar: 'Sonar',
      depth: 'Depth',
      altitude: 'Above the seabed',
      camera: 'Camera sees',
      sonarSees: 'Sonar sees',
      about: 'Stir up the water and the camera goes blind, while the sonar keeps drawing the same shapes. That is the reason to combine the two. The drone is Nautilus, which Vortex NTNU presented in 2026, drawn from the team’s open 3D model. The rest of the scene was made for this page and is not Vortex’s simulator.',
    },

    graphics: {
      setting: graphicsSetting,
      lighter: 'Your browser is not using your graphics card, so this is a lighter version.',
      chrome: (name) => `For the full one, turn on “${name}” in your browser’s system settings and relaunch it. Copy this into the address bar:`,
      firefox: 'For the full one, turn on hardware acceleration in your browser settings, under Performance, and restart it. Copy this into the address bar:',
      hide: 'Hide',
    },

    writeup: 'Read the write-up',
    allProjects: 'All projects',
    allPosts: 'All posts',
    more: 'More projects',
    onGithub: 'On GitHub',

    places: { wenxi: 'Wenxi', madrid: 'Madrid', trondheim: 'Trondheim' },
    placesTitle: 'Wenxi, Madrid, Trondheim',
    mapLabel: (a, b, c) => `Map of Europe and Asia. Wenxi to Madrid is ${a} km, Madrid to Trondheim ${b} km, Wenxi to Trondheim ${c} km.`,
    portrait: 'Portrait of Liang Ji Zhu',
    moreAbout: 'More about me',

    hobbiesTitle: 'Outside work',
    photos: 'Photos',
    photosText: 'Pictures I took, sorted by place.',
    noPhotos: 'There are no photos here yet.',
    photoCount: (n) => (n === 1 ? '1 photo' : `${n} photos`),
    allFrom: (place) => `All photos from ${place}`,
    photosOf: (place) => `Photos from ${place}`,
    photoLabel: (i, n) => `Photo ${i} of ${n}`,
    previous: 'Previous',
    next: 'Next',

    bottomTitle: 'You reached the bottom',
    bottom: 'This is as deep as the Trondheim fjord goes: 617 metres. If you came this far, write to me.',
    colophon: 'The mountains and the fjord are drawn from real elevation data: Terrain Tiles, with data © Kartverket, Copernicus EU-DEM and USGS. World map: Natural Earth. The drone is rendered from Vortex NTNU’s Nautilus model (MIT license). The red comes from the surname 朱, which means vermilion.',

    role: 'Role',
    period: 'Period',
    links: 'Links',
    nextProject: 'Next project',
  },

  es: {
    lead: 'Estudiante de Informática. Trabajo en cómo ven las máquinas cuando las condiciones empeoran: entre la nieve que cae y en aguas oscuras.',
    readCv: 'Leer mi CV',
    menu: 'Menú',
    close: 'Cerrar',
    skip: 'Saltar al contenido',

    road: {
      label: 'Una carretera invernal bordeada de balizas de nieve, con la montaña Snøhetta al fondo. Un detector dibuja un recuadro alrededor de cada baliza que encuentra.',
      box: 'baliza',
      weather: 'Tiempo',
      clear: 'Despejado',
      storm: 'Ventisca',
      found: (n, all) => `${n} de ${all} balizas detectadas`,
      sight: (m) => `Visibilidad ${m} m`,
      about: 'Los recuadros de la imagen son de verdad. Un pequeño detector escrito para esta página lee la imagen mientras la miras, y pierde las balizas cuando la nieve las tapa. El proyecto en sí es otra cosa: modelos YOLOv8 y RF-DETR entrenados con imágenes de carretera de Trøndelag.',
      scores: 'Resultado en el test oculto de la cámara de carretera, mAP@50:95',
      bars: [
        { name: 'RF-DETR-B', value: 72.64 },
        { name: 'Conjunto de YOLOv8 ajustado', value: 67.44 },
        { name: 'YOLOv8n, el punto de partida', value: 57.99 },
      ],
    },

    shore: 'Fiordo de Trondheim',

    sea: {
      label: 'Un dron submarino con un foco delante de una estación de válvulas amarilla en el fondo del mar. Mueve el puntero sobre la imagen, tócala o usa las flechas para dirigirlo.',
      steer: 'Mueve el puntero sobre la imagen para dirigir el dron. También funcionan las flechas.',
      steerTouch: 'Toca la imagen para dirigir el dron.',
      water: 'Agua',
      clear: 'Clara',
      murky: 'Turbia',
      sonar: 'Sónar',
      depth: 'Profundidad',
      altitude: 'Sobre el fondo',
      camera: 'La cámara ve',
      sonarSees: 'El sónar ve',
      about: 'Enturbia el agua y la cámara se queda ciega, mientras el sónar sigue dibujando las mismas formas. Por eso merece la pena combinarlos. El dron es Nautilus, que Vortex NTNU presentó en 2026, dibujado a partir del modelo 3D abierto del equipo. El resto de la escena se hizo para esta página y no es el simulador de Vortex.',
    },

    graphics: {
      setting: graphicsSetting,
      lighter: 'Tu navegador no está usando la tarjeta gráfica, así que esta es una versión más ligera.',
      chrome: (name) => `Para ver la completa, activa «${name}» en los ajustes de sistema del navegador y reinícialo. Copia esto en la barra de direcciones:`,
      firefox: 'Para ver la completa, activa la aceleración por hardware en los ajustes del navegador, en Rendimiento, y reinícialo. Copia esto en la barra de direcciones:',
      hide: 'Ocultar',
    },

    writeup: 'Leer el artículo',
    allProjects: 'Todos los proyectos',
    allPosts: 'Todas las entradas',
    more: 'Más proyectos',
    onGithub: 'En GitHub',

    places: { wenxi: 'Wenxi', madrid: 'Madrid', trondheim: 'Trondheim' },
    placesTitle: 'Wenxi, Madrid, Trondheim',
    mapLabel: (a, b, c) => `Mapa de Europa y Asia. De Wenxi a Madrid hay ${a} km, de Madrid a Trondheim ${b} km y de Wenxi a Trondheim ${c} km.`,
    portrait: 'Retrato de Liang Ji Zhu',
    moreAbout: 'Más sobre mí',

    hobbiesTitle: 'Fuera del trabajo',
    photos: 'Fotos',
    photosText: 'Fotos que he hecho, ordenadas por lugar.',
    noPhotos: 'Todavía no hay fotos.',
    photoCount: (n) => (n === 1 ? '1 foto' : `${n} fotos`),
    allFrom: (place) => `Todas las fotos de ${place}`,
    photosOf: (place) => `Fotos de ${place}`,
    photoLabel: (i, n) => `Foto ${i} de ${n}`,
    previous: 'Anterior',
    next: 'Siguiente',

    bottomTitle: 'Has llegado al fondo',
    bottom: 'El fiordo de Trondheim no baja más: 617 metros. Si has llegado hasta aquí, escríbeme.',
    colophon: 'Las montañas y el fiordo están dibujados con datos reales de elevación: Terrain Tiles, con datos © Kartverket, Copernicus EU-DEM y USGS. Mapa del mundo: Natural Earth. El dron se ha generado a partir del modelo de Nautilus de Vortex NTNU (licencia MIT). El rojo viene del apellido 朱, que significa bermellón.',

    role: 'Papel',
    period: 'Fechas',
    links: 'Enlaces',
    nextProject: 'Siguiente proyecto',
  },

  zh: {
    lead: '计算机专业学生，关注机器在恶劣条件下如何看清世界：在纷飞的大雪里，也在昏暗的水下。',
    readCv: '查看简历',
    menu: '菜单',
    close: '关闭',
    skip: '跳到正文',

    road: {
      label: '一条两侧立着雪杆的冬季公路，远处是斯诺赫塔山。检测器会框出它找到的每一根雪杆。',
      box: '雪杆',
      weather: '天气',
      clear: '晴朗',
      storm: '暴风雪',
      found: (n, all) => `找到 ${n} / ${all} 根雪杆`,
      sight: (m) => `能见度 ${m} 米`,
      about: '图中的方框是实时算出来的。一个专为本页编写的小检测器正在读取画面，雪遮住雪杆时，它也会跟丢。真正的项目则是另一回事：用特伦德拉格地区的道路图像训练 YOLOv8 和 RF-DETR 模型。',
      scores: '道路摄像头隐藏测试集得分，mAP@50:95',
      bars: [
        { name: 'RF-DETR-B', value: 72.64 },
        { name: '调优后的 YOLOv8 融合方案', value: 67.44 },
        { name: '起点：YOLOv8n', value: 57.99 },
      ],
    },

    shore: '特隆赫姆峡湾',

    sea: {
      label: '一台带照明灯的水下无人机，正对着海底一座黄色阀门站。在画面上移动指针、点按画面或使用方向键即可操控。',
      steer: '在画面上移动指针即可操控无人机，也可以使用方向键。',
      steerTouch: '点按画面即可操控无人机。',
      water: '水质',
      clear: '清澈',
      murky: '浑浊',
      sonar: '声呐',
      depth: '深度',
      altitude: '离海底',
      camera: '相机可见',
      sonarSees: '声呐可见',
      about: '把水搅浑，相机就看不见了，声呐却依然能画出同样的轮廓。这正是把两者结合起来的理由。画面中的无人机是 Vortex NTNU 于 2026 年发布的 Nautilus，根据团队公开的三维模型绘制。场景的其余部分专为本页制作，并不是 Vortex 的仿真器。',
    },

    graphics: {
      setting: graphicsSetting,
      lighter: '你的浏览器没有使用显卡，所以这里显示的是简化版。',
      chrome: (name) => `想看完整版，请在浏览器的系统设置中打开“${name}”，然后重新启动浏览器。把下面的地址复制到地址栏即可：`,
      firefox: '想看完整版，请在浏览器设置的“性能”中打开硬件加速，然后重新启动浏览器。把下面的地址复制到地址栏即可：',
      hide: '隐藏',
    },

    writeup: '阅读项目详情',
    allProjects: '全部项目',
    allPosts: '全部文章',
    more: '更多项目',
    onGithub: '在 GitHub 查看',

    places: { wenxi: '温溪', madrid: '马德里', trondheim: '特隆赫姆' },
    placesTitle: '温溪、马德里、特隆赫姆',
    mapLabel: (a, b, c) => `欧亚地图。温溪到马德里 ${a} 公里，马德里到特隆赫姆 ${b} 公里，温溪到特隆赫姆 ${c} 公里。`,
    portrait: '朱良继的照片',
    moreAbout: '更多关于我',

    hobbiesTitle: '工作之外',
    photos: '照片',
    photosText: '我拍的照片，按地点整理。',
    noPhotos: '这里还没有照片。',
    photoCount: (n) => `${n} 张照片`,
    allFrom: (place) => `${place}的全部照片`,
    photosOf: (place) => `${place}的照片`,
    photoLabel: (i, n) => `第 ${i} 张，共 ${n} 张`,
    previous: '上一张',
    next: '下一张',

    bottomTitle: '你到底了',
    bottom: '特隆赫姆峡湾最深处就在这里：617 米。既然都潜到这里了，给我写封信吧。',
    colophon: '山与峡湾依据真实高程数据绘制：Terrain Tiles，数据 © Kartverket、Copernicus EU-DEM 和 USGS。世界地图：Natural Earth。无人机图像由 Vortex NTNU 的 Nautilus 模型（MIT 许可）渲染而成。网站的红色取自姓氏「朱」，即朱红。',

    role: '角色',
    period: '时间',
    links: '链接',
    nextProject: '下一个项目',
  },
};

export default home;
