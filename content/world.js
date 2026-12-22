// Wording for the world on the home page. Keys mirror across the locales.
// Projects, posts, jobs and hobbies are not repeated here: the world reads
// them from projects.js, the posts, cv/content.js and hobbies.js.

const world = {
  en: {
    label: 'A small pixel art world with three cities, Wenxi, Madrid and Trondheim. A character walks through it and finds projects, posts and places. Everything in it is also on this page and in the menu.',
    cities: 'Cities',
    about: {
      madrid: 'I moved to Spain at seven. This is where I grew up, study and live.',
      trondheim: 'My Erasmus year at NTNU, 2025–2026: snow, a fjord and two projects.',
    },
    to: (city) => `To ${city}`,
    found: (n, all) => `${n} of ${all} found`,
    foundAll: (all) => `All ${all} found. Thank you for looking everywhere. Nautilus comes with you now.`,
    keys: 'Walk with A and D, jump with W, open with E. Click the ground to dig.',
    touch: 'Walk with the arrows. Tap a sign to open it, tap the ground to dig.',
    plain: 'Skip to the plain page',
    depth: (m) => `${m} m deep`,
    left: 'Walk left',
    right: 'Walk right',
    jump: 'Jump',
    down: 'Go down',
    open: 'Open',
    photo: 'Take a photo',
    flash: 'Use the flash',
    lens: 'The camera here works. Pick one of my lenses, look through it and take a photo of the world.',
    close: 'Close',
    source: 'Code on GitHub',
    readPost: 'Read the post',
    things: {
      uka: { links: [{ label: 'About UKA', href: 'https://www.uka.no/en/info/' }] },
      home: {
        title: 'Where I was raised',
        text: 'I was raised here in Wenxi, a town on a river, until I was seven. Then I moved to Spain.',
        link: 'My story',
      },
      seal: {
        title: 'My surname, 朱',
        text: 'Zhu is written 朱. It means vermilion, the red of seal ink, and it is the red you see all over this site.',
      },
      stone: {
        title: 'Behind the waterfall',
        text: 'There is no project here and nothing to read. You looked anyway, and that counts.',
      },
      study: {
        title: 'A quiet room',
        text: 'A personality test says I am an INTJ, the type that likes a quiet room and a long plan. You dug this deep to read it, so now you know.',
      },
      cv: { title: 'My CV', text: 'One page, in English, Spanish and Chinese. Read it here or download the PDF.', read: 'Read my CV', pdf: 'Download PDF' },
    },
  },

  es: {
    label: 'Un pequeño mundo de pixel art con tres ciudades: Wenxi, Madrid y Trondheim. Un personaje lo recorre y encuentra proyectos, entradas y lugares. Todo lo que hay en él está también en esta página y en el menú.',
    cities: 'Ciudades',
    about: {
      madrid: 'Llegué a España con siete años. Aquí crecí, estudio y vivo.',
      trondheim: 'Mi año de Erasmus en la NTNU, 2025–2026: nieve, un fiordo y dos proyectos.',
    },
    to: (city) => `A ${city}`,
    found: (n, all) => `${n} de ${all} encontrados`,
    foundAll: (all) => `Los ${all} encontrados. Gracias por mirar en todas partes. Nautilus te acompaña.`,
    keys: 'Camina con A y D, salta con W, abre con E. Haz clic en el suelo para cavar.',
    touch: 'Camina con las flechas. Toca un cartel para abrirlo y el suelo para cavar.',
    plain: 'Ir a la página normal',
    depth: (m) => `${m} m de profundidad`,
    left: 'Caminar a la izquierda',
    right: 'Caminar a la derecha',
    jump: 'Saltar',
    down: 'Bajar',
    open: 'Abrir',
    photo: 'Hacer una foto',
    flash: 'Usar el flash',
    lens: 'Esta cámara funciona. Elige uno de mis objetivos, mira lo que ve y haz una foto del mundo.',
    close: 'Cerrar',
    source: 'Código en GitHub',
    readPost: 'Leer la entrada',
    things: {
      uka: { links: [{ label: 'Sobre UKA', href: 'https://www.uka.no/en/info/' }] },
      home: {
        title: 'Donde me crie',
        text: 'Me crie aquí, en Wenxi, un pueblo junto a un río, hasta los siete años. Después me mudé a España.',
        link: 'Mi historia',
      },
      seal: {
        title: 'Mi apellido, 朱',
        text: 'Zhu se escribe 朱. Significa bermellón, el rojo de la tinta de los sellos, y es el rojo que ves por toda esta web.',
      },
      stone: {
        title: 'Detrás de la cascada',
        text: 'Aquí no hay ningún proyecto ni nada que leer. Has mirado de todos modos, y eso cuenta.',
      },
      study: {
        title: 'Una habitación tranquila',
        text: 'Un test de personalidad dice que soy INTJ, de los que prefieren una habitación tranquila y un plan a largo plazo. Has cavado hasta aquí abajo para leerlo, así que ya lo sabes.',
      },
      cv: { title: 'Mi CV', text: 'Una página, en español, inglés y chino. Léelo aquí o descarga el PDF.', read: 'Leer mi CV', pdf: 'Descargar PDF' },
    },
  },

  zh: {
    label: '一个像素画小世界，有温溪、马德里和特隆赫姆三座城市。角色在其中行走，会遇到项目、文章和地点。其中的所有内容在本页和菜单里也能找到。',
    cities: '城市',
    about: {
      madrid: '七岁时我搬到西班牙，在这里长大、读书、生活。',
      trondheim: '2025–2026 年在 NTNU 交换：雪、峡湾和两个项目。',
    },
    to: (city) => `前往${city}`,
    found: (n, all) => `已找到 ${n} / ${all}`,
    foundAll: (all) => `${all} 处全部找到，谢谢你走遍每个角落。Nautilus 会陪你同行。`,
    keys: 'A、D 行走，W 跳跃，E 打开。点击地面可以挖掘。',
    touch: '用箭头行走，点标牌打开，点地面挖掘。',
    plain: '跳到普通页面',
    depth: (m) => `水深 ${m} 米`,
    left: '向左走',
    right: '向右走',
    jump: '跳跃',
    down: '向下',
    open: '打开',
    photo: '拍照',
    flash: '开闪光灯',
    lens: '这台相机可以用。选一支我的镜头，看看取景框，再给这个世界拍张照。',
    close: '关闭',
    source: 'GitHub 代码',
    readPost: '阅读文章',
    things: {
      uka: { links: [{ label: 'UKA 官网', href: 'https://www.uka.no/en/info/' }] },
      home: {
        title: '我小时候的家',
        text: '七岁以前，我一直住在温溪，一座江边的小镇。后来搬到了西班牙。',
        link: '我的故事',
      },
      seal: {
        title: '我的姓，朱',
        text: '朱是我的姓，也是朱砂的红、印泥的红。整个网站用的就是这种红色。',
      },
      stone: {
        title: '瀑布后面',
        text: '这里没有项目，也没有文章。但你还是进来看了，这就算数。',
      },
      study: {
        title: '一间安静的屋子',
        text: '性格测试说我是 INTJ，喜欢安静的屋子和长远的计划。你一路挖到这么深才读到这句话，现在你知道了。',
      },
      cv: { title: '我的简历', text: '一页，有中文、英文和西班牙文版本。可以在线阅读，也可以下载 PDF。', read: '查看简历', pdf: '下载 PDF' },
    },
  },
};

export default world;
