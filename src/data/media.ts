/**
 * Реестр изображений сайта.
 *
 * Для каждой фотографии заранее определены пропорции, размер исходника,
 * назначение, место на странице и поведение при адаптации. Вёрстка
 * опирается на пропорции (aspect-ratio), а не на сами файлы, поэтому
 * замена заглушки на реальное фото не меняет композицию.
 *
 * Как заменить: положите фото в /photos/<name>.jpg (тот же путь и имя),
 * затем выполните `npm run images` — будут созданы WebP 640/1280/1920
 * в /public/images.
 */
export interface MediaSlot {
  /** Путь без расширения внутри /photos и /public/images */
  name: string;
  /** Соотношение сторон для CSS aspect-ratio */
  ratio: string;
  /** Рекомендуемый размер исходника, px */
  source: string;
  purpose: string;
  placement: string;
  responsive: string;
}

const slot = (s: MediaSlot) => s;

export const media = {
  hero: {
    main: slot({
      name: 'hero/hero-main',
      ratio: '4 / 5',
      source: '1600 × 2000',
      purpose: 'Главное изделие коллекции, тёмный фон, направленный свет',
      placement: 'Первый экран, правая часть сетки (колонки 8–12), на всю высоту',
      responsive: '≥1024: заполняет колонку по высоте, object-fit: cover. <768: на всю ширину, 4:5',
    }),
    detail: slot({
      name: 'hero/hero-detail',
      ratio: '1 / 1',
      source: '1200 × 1200',
      purpose: 'Макро: шов или фактура главного изделия',
      placement: 'Первый экран, нижний левый модуль рядом с описанием',
      responsive: 'Фиксированная ширина 120–168 px, скрывается на экранах <390',
    }),
  },
  workshop: {
    wide: slot({
      name: 'workshop/workshop-01',
      ratio: '3 / 2',
      source: '2400 × 1600',
      purpose: 'Мастерская или рабочий стол: материал, лекала, инструменты',
      placement: 'Секция «О бренде», левая часть (колонки 1–7)',
      responsive: 'На мобильных — на всю ширину, сохраняя 3:2',
    }),
    tall: slot({
      name: 'workshop/workshop-02',
      ratio: '4 / 5',
      source: '1600 × 2000',
      purpose: 'Образцы материала / палитра цветов',
      placement: 'Секция «О бренде», правая колонка со смещением вверх; кроп внутри заголовка',
      responsive: 'На мобильных — 62% ширины, выровнено вправо',
    }),
  },
  materials: [
    slot({ name: 'materials/mat-01', ratio: '1 / 1', source: '1600 × 1600', purpose: 'Макро: фактура кожи', placement: 'Секция «Материалы», пункт 01', responsive: 'Desktop: общий sticky-кадр. Mobile: внутри раскрытого пункта, 4:3' }),
    slot({ name: 'materials/mat-02', ratio: '1 / 1', source: '1600 × 1600', purpose: 'Макро: шов', placement: 'Секция «Материалы», пункт 02', responsive: 'Как mat-01' }),
    slot({ name: 'materials/mat-03', ratio: '1 / 1', source: '1600 × 1600', purpose: 'Макро: обработка края', placement: 'Секция «Материалы», пункт 03', responsive: 'Как mat-01' }),
    slot({ name: 'materials/mat-04', ratio: '1 / 1', source: '1600 × 1600', purpose: 'Макро: фурнитура', placement: 'Секция «Материалы», пункт 04', responsive: 'Как mat-01' }),
    slot({ name: 'materials/mat-05', ratio: '1 / 1', source: '1600 × 1600', purpose: 'Макро: конструкция, слои, отделения', placement: 'Секция «Материалы», пункт 05', responsive: 'Как mat-01' }),
  ],
  editorial: {
    wide: slot({
      name: 'editorial/plate-01',
      ratio: '16 / 10',
      source: '2400 × 1500',
      purpose: 'Имиджевый кадр изделия, крупный план, тёмный фон',
      placement: 'Разворот «Plate», от левого края экрана (колонки 1–8)',
      responsive: 'На мобильных — на всю ширину экрана без полей',
    }),
    tall: slot({
      name: 'editorial/plate-02',
      ratio: '4 / 5',
      source: '1600 × 2000',
      purpose: 'Макро фактуры / шва для пары к широкому кадру',
      placement: 'Разворот «Plate», колонки 10–12, выравнивание по нижнему краю',
      responsive: 'На мобильных — 64% ширины, со смещением вправо',
    }),
  },
  /** Карточки товаров: products/obj-XXX-1 (общий план), -2 (деталь, при наведении), -3 (тёмный фон) */
  product: {
    ratio: '4 / 5',
    source: '1600 × 2000',
  },
} as const;
