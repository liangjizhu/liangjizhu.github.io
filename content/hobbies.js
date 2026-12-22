// What Liang does outside work. Shown on the about page and in the world on
// the home page. Dates are on purpose approximate. `facts` is optional: a few
// lines with a label, a value and a sentence.

const hobbies = [
  {
    id: 'gym',
    title: { en: 'Powerlifting', es: 'Powerlifting', zh: '力量举' },
    text: {
      en: 'Squat, bench press and deadlift. This is what I go to the gym for.',
      es: 'Sentadilla, press de banca y peso muerto. A eso voy al gimnasio.',
      zh: '深蹲、卧推和硬拉。我去健身房就是为了练这三项。',
    },
  },
  {
    id: 'climbing',
    title: { en: 'Climbing', es: 'Escalada', zh: '攀岩' },
    text: {
      en: 'I started climbing when I lived in Norway.',
      es: 'Empecé a escalar cuando vivía en Noruega.',
      zh: '在挪威生活时开始接触攀岩。',
    },
  },
  {
    id: 'league',
    title: { en: 'League of Legends', es: 'League of Legends', zh: '英雄联盟' },
    text: {
      en: 'A strategy game in which two teams of five try to break into each other’s base. I have played since around 2020.',
      es: 'Un juego de estrategia en el que dos equipos de cinco intentan entrar en la base del otro. Juego desde 2020, más o menos.',
      zh: '一款五对五的策略游戏，目标是攻进对方的基地。我大约从 2020 年玩到现在。',
    },
    picture: { tier: 4 }, // counted from 0: iron, bronze, silver, gold, platinum, …
    facts: [
      {
        label: { en: 'Solo/duo rank', es: 'Rango en solo/dúo', zh: '单双排段位' },
        value: { en: 'Platinum IV', es: 'Platino IV', zh: '铂金 IV' },
        text: {
          en: 'As of December 2026. Platinum is the fifth of ten tiers. In this queue you play alone or with one other person.',
          es: 'A diciembre de 2026. Platino es el quinto de diez rangos. En esta cola se juega en solitario o con otra persona.',
          zh: '截至 2026 年 12 月。铂金在十个段位中排第五。单双排只能一个人或两个人一起排队。',
        },
      },
      {
        label: { en: 'Team play', es: 'En equipo', zh: '战队' },
        value: { en: 'Second place in Trondheim', es: 'Segundo puesto en Trondheim', zh: '特隆赫姆，第二名' },
        text: {
          en: 'I played in a team, in a tournament linked to NTNU’s esports community. We came second in our division, the seventh if I remember right.',
          es: 'Jugué con un equipo en un torneo vinculado a la comunidad de esports de la NTNU. Quedamos segundos en nuestra división, la séptima si no recuerdo mal.',
          zh: '我随队参加了一项与 NTNU 电竞社群有关的比赛，在我们所在的级别（印象中是第七级）拿到第二名。',
        },
      },
    ],
  },
  {
    id: 'camera',
    title: { en: 'Photography', es: 'Fotografía', zh: '摄影' },
    text: {
      en: 'I started taking photos around October 2024.',
      es: 'Empecé con la fotografía hacia octubre de 2024.',
      zh: '大约从 2024 年 10 月开始摄影。',
    },
    // What is in the bag. `size` is in millimetres and only for the drawing:
    // width, height and viewfinder of a camera, diameter and length of a lens,
    // and a number for the barrel if it fits.
    // Each lens can be tried in the world, at `mm`, on a `sensor` this wide.
    gear: [
      {
        name: 'Sony α7R V',
        drawing: 'camera',
        size: [131, 97, true],
        sensor: 36,
        text: { en: 'Full frame, with three prime lenses.', es: 'Formato completo, con tres objetivos fijos.', zh: '全画幅，配三支定焦镜头。' },
        lenses: [
          { name: 'Viltrox 16mm f/1.8', mm: 16, size: [85, 103, '16'] },
          { name: 'Viltrox 50mm f/1.4 Pro', mm: 50, size: [85, 111, '50'] },
          { name: 'Meike 85mm f/1.4', mm: 85, size: [87, 114, '85'] },
        ],
      },
      {
        name: 'Nikon Z30',
        drawing: 'camera',
        size: [128, 74, false],
        sensor: 23.5,
        text: { en: 'APS-C, with four Nikkor lenses.', es: 'APS-C, con cuatro objetivos Nikkor.', zh: 'APS-C 画幅，配四支尼克尔镜头。' },
        lenses: [
          { name: '16–50mm', mm: 16, size: [70, 32] },
          { name: '24mm f/1.7', mm: 24, size: [70, 40] },
          { name: '40mm f/2', mm: 40, size: [70, 46] },
          { name: '18–140mm', mm: 140, size: [73, 90, '140'] },
        ],
      },
      {
        name: 'Godox TT685II S',
        drawing: 'flash',
        size: [],
        text: { en: 'A flash for the Sony. There is a tripod too.', es: 'Un flash para la Sony. También hay un trípode.', zh: '索尼用的闪光灯，另外还有一个三脚架。' },
        brief: { en: 'Flash, and a tripod', es: 'Flash, y un trípode', zh: '闪光灯，还有三脚架' },
      },
    ],
  },
];

export default hobbies;
