// Global site configuration.
// Edit this file to customize profile, socials, CV links, and timeline.

const site = {
  name: 'Liang Ji Zhu',
  nameZh: '\u6731\u826F\u7EE7',
  handle: 'liangjizhu',
  email: 'liangjizhu29@gmail.com',
  url: 'https://liangjizhu.github.io',
  avatar: '/IMG_0521.jpg',
  ogImage: '/IMG_0521.jpg',
  locations: ['Madrid, Spain', 'Trondheim, Norway', 'Wenxi, China'],

  socials: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/liangjizhu' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/liangjizhu' },
    { id: 'email', label: 'Email', href: 'mailto:liangjizhu29@gmail.com' },
  ],

  repoUrl: 'https://github.com/liangjizhu/liangjizhu.github.io',

  cvFiles: {
    en: '/cv2026.pdf',
    es: '/cv2026_es.pdf',
    zh: '/cv2026_zh.pdf',
  },

  // The "about" story, translated per locale.
  about: {
    story: {
      en: [
        "I was raised in Wenxi, a town on a river in China, until I was seven. Then I moved to Spain. I grew up in Madrid and study Computer Science at UC3M. I spent 2025\u20132026 on an Erasmus year at NTNU in Trondheim, Norway, and in autumn 2026 I was a software engineering intern at Omnesia Technologies, which builds software for EU customs.",
        "I care about software that is reliable, readable, and honest about what it does. I like systems you can reason about, code you can re-read six months later, and teammates you can ship with.",
        "In Trondheim I contributed to Vortex NTNU\u2019s underwater-robot simulation stack. Outside of coursework I work through distributed-systems and compilers material on the side and play League of Legends with Iberian Raiders, the team I came second with in a Trondheim tournament.",
      ],
      es: [
        "Me crie en Wenxi, un pueblo de China junto a un r\u00EDo, hasta los siete a\u00F1os. Despu\u00E9s me mud\u00E9 a Espa\u00F1a. Crec\u00ED en Madrid y estudio Ingenier\u00EDa Inform\u00E1tica en la UC3M. Pas\u00E9 el curso 2025\u20132026 de Erasmus en la NTNU, en Trondheim (Noruega), y en oto\u00F1o de 2026 hice pr\u00E1cticas de ingenier\u00EDa de software en Omnesia Technologies, que desarrolla software para las aduanas de la UE.",
        "Me importa el software fiable, legible y honesto con lo que hace. Me gustan los sistemas sobre los que se puede razonar, el c\u00F3digo que se entiende medio a\u00F1o despu\u00E9s y los equipos con los que se puede entregar de verdad.",
        "En Trondheim colabor\u00E9 con Vortex NTNU en su pila de simulaci\u00F3n de robots submarinos. Fuera de las asignaturas repaso sistemas distribuidos y compiladores por mi cuenta y juego a League of Legends con Iberian Raiders, el equipo con el que qued\u00E9 segundo en un torneo de Trondheim.",
      ],
      zh: [
        "\u4E03\u5C81\u4EE5\u524D\u6211\u4F4F\u5728\u4E2D\u56FD\u6E29\u6EAA\uFF0C\u4E00\u5EA7\u6C5F\u8FB9\u7684\u5C0F\u9547\uFF0C\u540E\u6765\u642C\u5230\u897F\u73ED\u7259\u3002\u6211\u5728\u9A6C\u5FB7\u91CC\u957F\u5927\uFF0C\u5728\u5361\u6D1B\u65AF\u4E09\u4E16\u5927\u5B66\uFF08UC3M\uFF09\u4E3B\u4FEE\u8BA1\u7B97\u673A\u4E13\u4E1A\uFF0C2025\u20132026 \u5B66\u5E74\u5728\u632A\u5A01\u79D1\u6280\u5927\u5B66\uFF08NTNU\uFF09\u4EA4\u6362\u5B66\u4E60\uFF0C2026 \u5E74\u79CB\u5B63\u5728\u5F00\u53D1\u6B27\u76DF\u6D77\u5173\u8F6F\u4EF6\u7684 Omnesia Technologies \u62C5\u4EFB\u8F6F\u4EF6\u5DE5\u7A0B\u5B9E\u4E60\u751F\u3002",
        "\u6211\u5728\u610F\u8F6F\u4EF6\u662F\u5426\u53EF\u9760\u3001\u6613\u8BFB\uFF0C\u662F\u5426\u5982\u5B9E\u8BF4\u660E\u81EA\u5DF1\u505A\u4E86\u4EC0\u4E48\u3002\u6211\u559C\u6B22\u53EF\u4EE5\u63A8\u5BFC\u7684\u7CFB\u7EDF\uFF0C\u559C\u6B22\u534A\u5E74\u540E\u91CD\u8BFB\u4ECD\u80FD\u770B\u61C2\u7684\u4EE3\u7801\uFF0C\u559C\u6B22\u80FD\u4E00\u8D77\u4EA4\u4ED8\u7684\u961F\u53CB\u3002",
        "\u5728\u7279\u9686\u8D6B\u59C6\u671F\u95F4\uFF0C\u6211\u53C2\u4E0E\u4E86 Vortex NTNU \u7684\u6C34\u4E0B\u673A\u5668\u4EBA\u4EFF\u771F\u6846\u67B6\u5F00\u53D1\u3002\u8BFE\u7A0B\u4E4B\u5916\uFF0C\u6211\u81EA\u5B66\u5206\u5E03\u5F0F\u7CFB\u7EDF\u548C\u7F16\u8BD1\u539F\u7406\uFF0C\u5E76\u968F Iberian Raiders \u6218\u961F\u6253\u300A\u82F1\u96C4\u8054\u76DF\u300B\uFF0C\u5728\u7279\u9686\u8D6B\u59C6\u7684\u4E00\u9879\u6BD4\u8D5B\u4E2D\u62FF\u5230\u7B2C\u4E8C\u540D\u3002",
      ],
    },

    values: {
      en: [
        { title: 'Reliability over cleverness', text: 'I\u2019d rather ship something simple that holds than something clever that surprises you at 3am.' },
        { title: 'Clarity for future me', text: 'Code, commits and docs should make sense to the teammate I\u2019ll be in six months.' },
        { title: 'Ask good questions', text: 'Debugging, research and exchange life all reward the same skill: asking a sharper question.' },
        { title: 'Show up for the team', text: 'Volunteering at UKA and playing in Iberian Raiders taught me the same thing \u2014 reliability compounds.' },
      ],
      es: [
        { title: 'Fiable antes que ingenioso', text: 'Prefiero entregar algo simple que aguante a algo brillante que falle a las tres de la ma\u00F1ana.' },
        { title: 'Claridad para mi yo futuro', text: 'El c\u00F3digo, los commits y la documentaci\u00F3n deben entenderse dentro de medio a\u00F1o.' },
        { title: 'Hacer mejores preguntas', text: 'Depurar, investigar y vivir un Erasmus recompensan lo mismo: afinar la pregunta.' },
        { title: 'Estar ah\u00ED para el equipo', text: 'Lo aprend\u00ED siendo voluntario en UKA y jugando con Iberian Raiders \u2014 la fiabilidad suma.' },
      ],
      zh: [
        { title: '\u53EF\u9760\u6BD4\u806A\u660E\u91CD\u8981', text: '\u6BD4\u8D77\u5728\u51CC\u6668\u4E09\u70B9\u8BA9\u4EBA\u5403\u60CA\u7684\u7CBE\u5999\u65B9\u6848\uFF0C\u6211\u5B81\u613F\u4EA4\u4ED8\u4E00\u4E2A\u7B80\u5355\u3001\u7A33\u5B9A\u7684\u65B9\u6848\u3002' },
        { title: '\u4E3A\u672A\u6765\u7684\u81EA\u5DF1\u5199\u6E05\u695A', text: '\u4EE3\u7801\u3001\u63D0\u4EA4\u4FE1\u606F\u4E0E\u6587\u6863\u90FD\u5E94\u8BE5\u8BA9\u534A\u5E74\u540E\u7684\u81EA\u5DF1\u80FD\u770B\u61C2\u3002' },
        { title: '\u63D0\u95EE\u66F4\u597D\u7684\u95EE\u9898', text: '\u8C03\u8BD5\u3001\u7814\u7A76\u4E0E\u4EA4\u6362\u751F\u6D3B\u5956\u52B1\u7684\u662F\u540C\u4E00\u79CD\u80FD\u529B\uFF1A\u5C06\u95EE\u9898\u95EE\u5F97\u66F4\u51C6\u3002' },
        { title: '\u56E2\u961F\u9700\u8981\u65F6\uFF0C\u6211\u90FD\u5728', text: '\u5728 UKA \u505A\u5FD7\u613F\u8005\uFF0C\u5728 Iberian Raiders \u6253\u6BD4\u8D5B\uFF0C\u6559\u6211\u7684\u662F\u540C\u4E00\u4EF6\u4E8B\uFF1A\u53EF\u9760\u662F\u590D\u5229\u7684\u3002' },
      ],
    },

    stack: [
      { group: { en: 'Languages', es: 'Lenguajes', zh: '\u7F16\u7A0B\u8BED\u8A00' }, items: { en: ['C++', 'Python', 'C', 'JavaScript', 'Bash'] } },
      { group: { en: 'Robotics', es: 'Rob\u00F3tica', zh: '\u673A\u5668\u4EBA' }, items: { en: ['ROS2', 'Stonefish', 'OpenCV'] } },
      { group: { en: 'Systems', es: 'Sistemas', zh: '\u7CFB\u7EDF\u5DE5\u5177' }, items: { en: ['Linux', 'Git', 'Docker', 'gdb'] } },
      {
        group: { en: 'Areas', es: '\u00C1reas', zh: '\u65B9\u5411' },
        items: {
          en: ['Algorithms', 'Distributed systems', 'Simulation', 'Computer vision'],
          es: ['Algoritmos', 'Sistemas distribuidos', 'Simulaci\u00F3n', 'Visi\u00F3n por computador'],
          zh: ['\u7B97\u6CD5', '\u5206\u5E03\u5F0F\u7CFB\u7EDF', '\u4EFF\u771F', '\u8BA1\u7B97\u673A\u89C6\u89C9'],
        },
      },
    ],

    languages: [
      { code: 'zh', labelEn: 'Chinese (Mandarin)', labelEs: 'Chino (mandar\u00EDn)', labelZh: '\u4E2D\u6587\uFF08\u666E\u901A\u8BDD\uFF09', levelEn: 'Native', levelEs: 'Nativo', levelZh: '\u6BCD\u8BED' },
      { code: 'es', labelEn: 'Spanish', labelEs: 'Espa\u00F1ol', labelZh: '\u897F\u73ED\u7259\u8BED', levelEn: 'Native / bilingual', levelEs: 'Nativo / biling\u00FCe', levelZh: '\u6BCD\u8BED / \u53CC\u8BED\u6C34\u5E73' },
      { code: 'en', labelEn: 'English', labelEs: 'Ingl\u00E9s', labelZh: '\u82F1\u8BED', levelEn: 'B2 certified', levelEs: 'B2 certificado', levelZh: 'B2 \u8BC1\u4E66' },
    ],

    timeline: [
      {
        year: '2026',
        titleEn: 'Software Engineering Intern \u00B7 Omnesia Technologies, Madrid',
        titleEs: 'Ingeniero de software en pr\u00E1cticas \u00B7 Omnesia Technologies, Madrid',
        titleZh: '\u8F6F\u4EF6\u5DE5\u7A0B\u5B9E\u4E60\u751F \u00B7 Omnesia Technologies\uFF0C\u9A6C\u5FB7\u91CC',
        textEn: 'October to November. Worked on an AI-based platform for EU customs: document reading, ERP integration and company-name matching. Directed an AI coding agent, reviewed its code and validated the results.',
        textEs: 'De octubre a noviembre. Trabaj\u00E9 en una plataforma basada en IA para las aduanas de la UE: lectura de documentos, integraci\u00F3n con un ERP y emparejamiento de nombres de empresas. Dirig\u00ED un agente de programaci\u00F3n con IA, revis\u00E9 su c\u00F3digo y valid\u00E9 los resultados.',
        textZh: '10 \u6708\u81F3 11 \u6708\u3002\u53C2\u4E0E\u9762\u5411\u6B27\u76DF\u6D77\u5173\u7684 AI \u8F6F\u4EF6\u5E73\u53F0\u5F00\u53D1\uFF1A\u6587\u6863\u8BFB\u53D6\u3001ERP \u96C6\u6210\u548C\u4F01\u4E1A\u540D\u79F0\u5339\u914D\u3002\u6307\u6325 AI \u7F16\u7A0B\u4EE3\u7406\uFF0C\u5BA1\u67E5\u5176\u4EE3\u7801\u5E76\u9A8C\u8BC1\u7ED3\u679C\u3002',
      },
      {
        year: '2025\u20132026',
        titleEn: 'Erasmus \u00B7 NTNU, Trondheim',
        titleEs: 'Erasmus \u00B7 NTNU, Trondheim',
        titleZh: 'Erasmus \u4EA4\u6362 \u00B7 \u632A\u5A01\u79D1\u6280\u5927\u5B66',
        textEn: 'Studied at NTNU and worked on underwater-robot simulation with Vortex NTNU (ROS2, C++, Stonefish).',
        textEs: 'Estudi\u00E9 en la NTNU y trabaj\u00E9 en simulaci\u00F3n de robots submarinos con Vortex NTNU (ROS2, C++, Stonefish).',
        textZh: '\u5728 NTNU \u5B66\u4E60\uFF0C\u5E76\u53C2\u4E0E Vortex NTNU \u7684\u6C34\u4E0B\u673A\u5668\u4EBA\u4EFF\u771F\u5DE5\u4F5C\uFF08ROS2\u3001C++\u3001Stonefish\uFF09\u3002',
      },
      {
        year: '2025',
        titleEn: 'Volunteer host \u00B7 UKA, Trondheim',
        titleEs: 'Voluntario \u00B7 UKA, Trondheim',
        titleZh: '\u5FD7\u613F\u8005 \u00B7 UKA\uFF0C\u7279\u9686\u8D6B\u59C6',
        textEn: 'September to November. UKA is the largest cultural festival in Norway, and about 2,000 student volunteers run it every other autumn. I was a \u201Cvert\u201D, Norwegian for host: one of many volunteers behind a concert. We set up the fences and patrolled the grounds.',
        textEs: 'De septiembre a noviembre. UKA es el mayor festival cultural de Noruega, y lo sacan adelante cada dos oto\u00F1os unos 2000 estudiantes voluntarios. Fui \u00ABvert\u00BB, anfitri\u00F3n en noruego: uno de los muchos voluntarios de un concierto. Montamos las vallas e hicimos rondas por el recinto.',
        textZh: '9 \u6708\u81F3 11 \u6708\u3002UKA \u662F\u632A\u5A01\u6700\u5927\u7684\u6587\u5316\u8282\uFF0C\u6BCF\u4E24\u5E74\u79CB\u5929\u4E3E\u529E\u4E00\u6B21\uFF0C\u7531\u7EA6 2,000 \u540D\u5B66\u751F\u5FD7\u613F\u8005\u8FD0\u8425\u3002\u6211\u62C5\u4EFB vert\uFF08\u632A\u5A01\u8BED\uFF0C\u610F\u4E3A\u201C\u63A5\u5F85\u5458\u201D\uFF09\uFF0C\u662F\u4E00\u573A\u6F14\u5531\u4F1A\u80CC\u540E\u4F17\u591A\u5FD7\u613F\u8005\u4E2D\u7684\u4E00\u5458\uFF1A\u642D\u5EFA\u56F4\u680F\uFF0C\u5728\u573A\u5730\u5DE1\u903B\u3002',
      },
      {
        year: '2021\u2013',
        titleEn: 'CS Bachelor \u00B7 UC3M Madrid',
        titleEs: 'Grado en Inform\u00E1tica \u00B7 UC3M',
        titleZh: '\u8BA1\u7B97\u673A\u5B66\u58EB \u00B7 UC3M',
        textEn: 'Bachelor in Computer Science and Engineering. Also worked part-time as a shop assistant while studying.',
        textEs: 'Grado en Ingenier\u00EDa Inform\u00E1tica. Lo compagin\u00E9 con un trabajo a tiempo parcial como dependiente.',
        textZh: '\u8BA1\u7B97\u673A\u4E0E\u5DE5\u7A0B\u5B66\u58EB\u3002\u5728\u6B64\u671F\u95F4\u4EA6\u4EE5\u5E97\u5458\u8EAB\u4EFD\u517C\u804C\u3002',
      },
      {
        year: '2020',
        titleEn: 'Science & Technology Baccalaureate',
        titleEs: 'Bachillerato de Ciencias y Tecnolog\u00EDa',
        titleZh: '\u79D1\u6280\u9AD8\u4E2D\u6BD5\u4E1A',
        textEn: 'Colegio Villa de M\u00F3stoles. Final grade 9.60.',
        textEs: 'Colegio Villa de M\u00F3stoles. Nota final 9,60.',
        textZh: 'Colegio Villa de M\u00F3stoles\uFF0C\u6700\u7EC8\u6210\u7EE9 9.60\u3002',
      },
    ],
  },
};

export default site;
