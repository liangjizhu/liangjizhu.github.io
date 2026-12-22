// CV text in the three site languages. Run `node cv/build.js` after editing.
const contact = [
  ['envelope', 'liangjizhu29@gmail.com', 'mailto:liangjizhu29@gmail.com'],
  ['linkedin', 'linkedin.com/in/liangjizhu', 'https://www.linkedin.com/in/liangjizhu'],
  ['globe', 'liangjizhu.github.io', 'https://liangjizhu.github.io'],
];

module.exports = {
  en: {
    file: 'cv2026.pdf',
    lang: 'en',
    name: 'Liang Ji Zhu',
    role: 'Computer Science Student',
    place: 'Madrid, Spain',
    contact,
    headings: { contact: 'Contact', skills: 'Skills', languages: 'Languages', interests: 'Interests' },
    skills: [
      ['code', 'Python, C++, ROS2'],
      ['laptop-code', 'Software Development'],
      ['robot', 'AI-Assisted Development'],
      ['database', 'Databases'],
      ['bug', 'Debugging & Troubleshooting'],
      ['diagram-project', 'Project Management Tools'],
      ['file-lines', 'Documentation & Code Readability'],
      ['users', 'Teamwork & Communication'],
      ['brain', 'Algorithmic & Logical Thinking'],
    ],
    languages: ['Chinese — Native', 'Spanish — Native / Bilingual', 'English — B2 Certified'],
    interests: [
      ['code-branch', 'Data Structures & Algorithms'],
      ['robot', 'Robotics Simulation'],
      ['laptop-code', 'Software Engineering'],
      ['server', 'Systems & Data'],
    ],
    sections: [
      {
        title: 'Professional Summary',
        text: 'Computer Science student with a solid foundation in software development, data structures, and cybersecurity. Recent internship experience on a production platform for EU customs, and hands-on robotics simulation with ROS2, C++, and Stonefish during an Erasmus year in Norway. Interested in building efficient and reliable software systems.',
      },
      {
        title: 'Experience',
        items: [
          {
            title: 'Software Engineering Intern',
            where: 'Omnesia Technologies — Madrid, Spain',
            when: 'October 2026 – November 2026',
            bullets: [
              'Worked on an AI-based platform for EU customs: reading declarations and invoices, connecting to an ERP, and matching company names, with Python, PostgreSQL, and AWS.',
              'Directed an AI coding agent (Claude Code) for most of the implementation: set the scope, reviewed and corrected its code, and kept validation separate from implementation.',
              'Made design decisions for the library that groups variants of a supplier’s name, and published versions 2.0.0 to 2.2.0.',
              'Fixed an Excel export that ran out of memory, cutting its peak from 327 MB to 185 MB in a 50,000-row synthetic test.',
            ],
          },
          {
            title: 'Simulator Engineer',
            where: 'Vortex NTNU — Trondheim, Norway',
            when: 'September 2025 – February 2026',
            bullets: [
              'Contributed to the simulation workflow of an underwater drone project with ROS2, C++, and Stonefish.',
              'Captured synthetic image data in the simulator to support experimentation and training tasks.',
              'Investigated stereo camera and sonar data fusion, including troubleshooting unstable output during integration.',
            ],
          },
          {
            title: 'Volunteer Host (Vert)',
            where: 'UKA Festival — Trondheim, Norway',
            when: 'September 2025 – November 2025',
            bullets: ['Part of a large volunteer team running a concert at Norway’s largest cultural festival: prepared venues, set up fences and patrolled the grounds.'],
          },
          {
            title: 'Shop Assistant',
            where: 'Alimentación Bazar — Madrid, Spain',
            when: 'March 2021 – August 2025',
            bullets: ['Assisted customers and supported day-to-day store operations in a fast-paced environment.'],
          },
        ],
      },
      {
        title: 'Projects',
        items: [
          {
            title: 'Snow Pole Detection',
            where: 'Computer Vision Project with Fei Hu, NTNU',
            bullets: [
              'Trained and compared YOLOv8 and RF-DETR models that detect roadside snow poles for winter driving.',
              'Reached 72.64% mAP@50:95 with RF-DETR on a hidden test set, against 67.44% for a tuned YOLOv8 ensemble.',
            ],
          },
          {
            title: 'Distributed File Sharing System',
            where: 'Distributed Systems Project',
            bullets: ['Developed a peer-to-peer system combining C server components with Python services, with client-to-client transfers over RPC and REST.'],
          },
        ],
      },
      {
        title: 'Education',
        items: [
          { title: 'Bachelor in Computer Science and Engineering', where: 'Universidad Carlos III de Madrid', note: 'Student · Erasmus exchange at NTNU, Norway, 2025/2026' },
          { title: 'Science and Technology Baccalaureate', where: 'Colegio Villa de Móstoles', note: 'Class of 2020 · Final grade: 9.60' },
        ],
      },
      {
        title: 'Extracurricular',
        items: [{ title: 'Competitive Esports Player — Iberian Raiders', bullets: ['Second place in our division of a League of Legends tournament linked to NTNU’s esports community, Trondheim.'] }],
      },
    ],
  },

  es: {
    file: 'cv2026_es.pdf',
    lang: 'es',
    name: 'Liang Ji Zhu',
    role: 'Estudiante de Ingeniería Informática',
    place: 'Madrid, España',
    contact,
    headings: { contact: 'Contacto', skills: 'Competencias', languages: 'Idiomas', interests: 'Áreas de interés' },
    skills: [
      ['code', 'Python, C++, ROS2'],
      ['laptop-code', 'Desarrollo de software'],
      ['robot', 'Desarrollo asistido por IA'],
      ['database', 'Bases de datos'],
      ['bug', 'Depuración y resolución de incidencias'],
      ['diagram-project', 'Herramientas de gestión de proyectos'],
      ['file-lines', 'Documentación y calidad de código'],
      ['users', 'Trabajo en equipo y comunicación'],
      ['brain', 'Pensamiento lógico y algorítmico'],
    ],
    languages: ['Chino — Nativo', 'Español — Nativo / Bilingüe', 'Inglés — B2'],
    interests: [
      ['code-branch', 'Estructuras de datos y algoritmos'],
      ['robot', 'Simulación robótica'],
      ['laptop-code', 'Ingeniería del software'],
      ['server', 'Sistemas y gestión de datos'],
    ],
    sections: [
      {
        title: 'Perfil profesional',
        text: 'Estudiante de Ingeniería Informática con una sólida base en desarrollo de software, estructuras de datos y ciberseguridad. Prácticas recientes en una plataforma en producción para las aduanas de la UE y experiencia en simulación robótica con ROS2, C++ y Stonefish durante un año Erasmus en Noruega. Interesado en desarrollar sistemas eficientes y fiables.',
      },
      {
        title: 'Experiencia',
        items: [
          {
            title: 'Ingeniero de software en prácticas',
            where: 'Omnesia Technologies — Madrid, España',
            when: 'Octubre 2026 – Noviembre 2026',
            bullets: [
              'Trabajo en una plataforma basada en IA para las aduanas de la UE: lectura de declaraciones y facturas, conexión con un ERP y emparejamiento de nombres de empresas, con Python, PostgreSQL y AWS.',
              'Dirección de un agente de programación con IA (Claude Code) en la mayor parte de la implementación: definir el alcance, revisar y corregir su código y separar la validación de la implementación.',
              'Decisiones de diseño en la librería que agrupa las variantes del nombre de un proveedor y publicación de las versiones 2.0.0 a 2.2.0.',
              'Corrección de una exportación a Excel que agotaba la memoria: el pico bajó de 327 MB a 185 MB en una prueba sintética de 50 000 filas.',
            ],
          },
          {
            title: 'Ingeniero de simulación',
            where: 'Vortex NTNU — Trondheim, Noruega',
            when: 'Septiembre 2025 – Febrero 2026',
            bullets: [
              'Participación en el flujo de simulación de un proyecto de dron submarino con ROS2, C++ y Stonefish.',
              'Captura de imágenes sintéticas en el simulador para apoyar tareas de experimentación y entrenamiento.',
              'Investigación de la fusión de datos de cámara estéreo y sónar, con depuración de resultados inestables durante la integración.',
            ],
          },
          {
            title: 'Voluntario de organización (Vert)',
            where: 'Festival UKA — Trondheim, Noruega',
            when: 'Septiembre 2025 – Noviembre 2025',
            bullets: ['Parte de un equipo numeroso de voluntarios en un concierto del mayor festival cultural de Noruega: preparación de recintos, montaje de vallas y rondas de vigilancia.'],
          },
          {
            title: 'Dependiente',
            where: 'Alimentación Bazar — Madrid, España',
            when: 'Marzo 2021 – Agosto 2025',
            bullets: ['Atención al cliente y apoyo en las operaciones diarias en un entorno dinámico.'],
          },
        ],
      },
      {
        title: 'Proyectos',
        items: [
          {
            title: 'Detección de balizas de nieve',
            where: 'Proyecto de visión por computador con Fei Hu, NTNU',
            bullets: [
              'Entrenamiento y comparación de modelos YOLOv8 y RF-DETR para detectar balizas en conducción invernal.',
              '72,64 % de mAP@50:95 con RF-DETR en un test oculto, frente al 67,44 % de un conjunto YOLOv8 ajustado.',
            ],
          },
          {
            title: 'Sistema distribuido de compartición de archivos',
            where: 'Proyecto de Sistemas Distribuidos',
            bullets: ['Sistema peer-to-peer con servidor en C y servicios en Python, con transferencias entre clientes mediante RPC y REST.'],
          },
        ],
      },
      {
        title: 'Formación académica',
        items: [
          { title: 'Grado en Ingeniería Informática', where: 'Universidad Carlos III de Madrid', note: 'Estudiante · Intercambio Erasmus en la NTNU, Noruega, curso 2025/2026' },
          { title: 'Bachillerato de Ciencias y Tecnología', where: 'Colegio Villa de Móstoles', note: 'Promoción 2020 · Nota final: 9,60' },
        ],
      },
      {
        title: 'Actividades extracurriculares',
        items: [{ title: 'Jugador competitivo de esports — Iberian Raiders', bullets: ['Segundo puesto en nuestra división de un torneo de League of Legends vinculado a la comunidad de esports de la NTNU, Trondheim.'] }],
      },
    ],
  },

  zh: {
    file: 'cv2026_zh.pdf',
    lang: 'zh-CN',
    name: '朱良继',
    role: '计算机专业学生',
    place: '马德里，西班牙',
    contact,
    headings: { contact: '联系方式', skills: '技能', languages: '语言', interests: '兴趣方向' },
    skills: [
      ['code', 'Python, C++, ROS2'],
      ['laptop-code', '软件开发'],
      ['robot', 'AI 辅助开发'],
      ['database', '数据库'],
      ['bug', '调试与故障排查'],
      ['diagram-project', '项目管理工具'],
      ['file-lines', '文档编写与代码可读性'],
      ['users', '团队合作与沟通'],
      ['brain', '算法与逻辑思维'],
    ],
    languages: ['中文 — 母语', '西班牙语 — 母语 / 双语水平', '英语 — B2 证书'],
    interests: [
      ['code-branch', '数据结构与算法'],
      ['robot', '机器人仿真'],
      ['laptop-code', '软件工程'],
      ['server', '系统与数据'],
    ],
    sections: [
      {
        title: '个人简介',
        text: '计算机专业学生，具备扎实的软件开发、数据结构和网络安全基础。近期在一个已投入生产的欧盟海关软件平台实习，此前在挪威 Erasmus 交换期间使用 ROS2、C++ 和 Stonefish 参与机器人仿真。对构建高效、可靠的软件系统充满兴趣。',
      },
      {
        title: '经历',
        items: [
          {
            title: '软件工程实习生',
            where: 'Omnesia Technologies — 西班牙，马德里',
            when: '2026 年 10 月 – 2026 年 11 月',
            bullets: [
              '参与开发面向欧盟海关的 AI 软件平台：读取报关单和发票、对接 ERP 系统、匹配企业名称，使用 Python、PostgreSQL 和 AWS。',
              '指挥 AI 编程代理（Claude Code）完成大部分代码实现：界定范围，审查并修正其代码，并将验证与实现分开进行。',
              '参与供应商名称变体归并库的设计决策，并发布 2.0.0 至 2.2.0 版本。',
              '修复 Excel 导出内存耗尽的问题：在 5 万行的合成测试中，内存峰值从 327 MB 降至 185 MB。',
            ],
          },
          {
            title: '仿真工程师',
            where: 'Vortex NTNU — 挪威，特隆赫姆',
            when: '2025 年 9 月 – 2026 年 2 月',
            bullets: [
              '使用 ROS2、C++ 和 Stonefish，参与水下无人机项目的仿真工作流程。',
              '在仿真环境中采集合成图像数据，用于支持实验与训练任务。',
              '研究双目相机与声呐数据融合，并在集成过程中对不稳定输出进行排查与调试。',
            ],
          },
          {
            title: '志愿者（Vert）',
            where: 'UKA 文化节 — 挪威，特隆赫姆',
            when: '2025 年 9 月 – 2025 年 11 月',
            bullets: ['在挪威最大的文化节上，与众多志愿者一起保障一场演唱会：布置场地、搭建围栏、现场巡逻。'],
          },
          {
            title: '店员',
            where: 'Alimentación Bazar — 西班牙，马德里',
            when: '2021 年 3 月 – 2025 年 8 月',
            bullets: ['在快节奏的工作环境中负责客户服务并支持门店日常运营。'],
          },
        ],
      },
      {
        title: '项目',
        items: [
          {
            title: '雪杆检测',
            where: '计算机视觉项目，与 Fei Hu 合作，NTNU',
            bullets: [
              '训练并比较 YOLOv8 与 RF-DETR 模型，用于冬季驾驶环境下的雪杆检测。',
              'RF-DETR 在隐藏测试集上的 mAP@50:95 达到 72.64%，调优后的 YOLOv8 融合方案为 67.44%。',
            ],
          },
          {
            title: '分布式文件共享系统',
            where: '分布式系统项目',
            bullets: ['开发点对点文件共享系统，结合 C 语言服务器组件与 Python 服务，客户端之间通过 RPC 和 REST 传输文件。'],
          },
        ],
      },
      {
        title: '教育背景',
        items: [
          { title: '计算机科学与工程学士', where: '马德里卡洛斯三世大学', note: '在读 · 2025/2026 学年赴挪威 NTNU 进行 Erasmus 交换' },
          { title: '科学与技术高中毕业', where: 'Colegio Villa de Móstoles', note: '2020 届 · 最终成绩：9.60' },
        ],
      },
      {
        title: '课外活动',
        items: [{ title: '电竞选手 — Iberian Raiders', bullets: ['在特隆赫姆一项与 NTNU 电竞社群有关的《英雄联盟》比赛中，获得所在级别的第二名。'] }],
      },
    ],
  },
};
