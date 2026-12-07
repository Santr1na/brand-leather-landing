/**
 * Данные каталога.
 *
 * ВНИМАНИЕ: товары, цены, размеры и характеристики — демонстрационные.
 * Замените их реальными данными. Изображения товара подключаются по
 * шаблону products/obj-<id>-<n> (см. src/data/media.ts).
 *
 * price: число в рублях или null → «Цена по запросу».
 */
import { brand } from '../config/brand';

export type CategoryId = 'wallets' | 'cardholders' | 'belts' | 'bags' | 'covers' | 'accessories';

export interface Category {
  id: CategoryId;
  label: string;
  code: string;
}

export const categories: Category[] = [
  { id: 'wallets', label: 'Кошельки', code: 'WL' },
  { id: 'cardholders', label: 'Картхолдеры', code: 'CH' },
  { id: 'belts', label: 'Ремни', code: 'BL' },
  { id: 'bags', label: 'Сумки', code: 'BG' },
  { id: 'covers', label: 'Обложки', code: 'CV' },
  { id: 'accessories', label: 'Аксессуары', code: 'AC' },
];

export interface Spec {
  label: string;
  value: string;
}

export interface Product {
  /** Порядковый номер объекта: 001 */
  id: string;
  category: CategoryId;
  /** Тип изделия, крупно */
  name: string;
  /** Название модели */
  model: string;
  /** Техническая строка материала: LEATHER / BLACK */
  material: string;
  color: string;
  price: number | null;
  status?: 'new' | 'preorder';
  description: string;
  specs: Spec[];
  /** Количество кадров в галерее (products/obj-<id>-1 … -n) */
  shots: number;
}

const raw: Product[] = [
  {
    id: '001',
    category: 'cardholders',
    name: 'Картхолдер',
    model: 'Плоскость',
    material: 'LEATHER / BLACK',
    color: 'Чёрный',
    price: 4900,
    status: 'new',
    description:
      'Плоский картхолдер на три отделения. Центральный карман с вырезом под палец — карту можно достать одним движением, не вынимая остальные.',
    specs: [
      { label: 'Материал', value: 'Кожа' },
      { label: 'Цвет', value: 'Чёрный' },
      { label: 'Размер', value: '102 × 72 мм' },
      { label: 'Отделения', value: '3 кармана' },
      { label: 'Вместимость', value: 'до 6 карт' },
    ],
    shots: 3,
  },
  {
    id: '002',
    category: 'wallets',
    name: 'Кошелёк',
    model: 'Сгиб',
    material: 'LEATHER / ESPRESSO',
    color: 'Тёмно-коричневый',
    price: null,
    description:
      'Компактный кошелёк с одним сгибом. Отделение для купюр во всю ширину и карманы для карт по обе стороны.',
    specs: [
      { label: 'Материал', value: 'Кожа' },
      { label: 'Цвет', value: 'Тёмно-коричневый' },
      { label: 'Размер', value: '115 × 92 мм' },
      { label: 'Отделения', value: 'Купюры, 6 карт' },
      { label: 'Застёжка', value: 'Без застёжки' },
    ],
    shots: 3,
  },
  {
    id: '003',
    category: 'belts',
    name: 'Ремень',
    model: 'Линия',
    material: 'LEATHER / BLACK',
    color: 'Чёрный',
    price: 7400,
    description:
      'Ремень шириной 35 мм с прямоугольной пряжкой. Пять отверстий с равным шагом, длина подгоняется под заказ.',
    specs: [
      { label: 'Материал', value: 'Кожа, металл' },
      { label: 'Цвет', value: 'Чёрный' },
      { label: 'Ширина', value: '35 мм' },
      { label: 'Длина', value: 'По размеру' },
      { label: 'Пряжка', value: 'Прямоугольная' },
    ],
    shots: 3,
  },
  {
    id: '004',
    category: 'bags',
    name: 'Сумка',
    model: 'Объём',
    material: 'LEATHER / TOBACCO',
    color: 'Табачный',
    price: null,
    status: 'preorder',
    description:
      'Сумка-тоут трапециевидной формы с двумя ручками. Открытый верх, внутренний карман, мягкая конструкция без каркаса.',
    specs: [
      { label: 'Материал', value: 'Кожа, металл' },
      { label: 'Цвет', value: 'Табачный' },
      { label: 'Размер', value: '380 × 320 × 120 мм' },
      { label: 'Ручки', value: '2, длина 520 мм' },
      { label: 'Внутри', value: '1 карман' },
    ],
    shots: 3,
  },
  {
    id: '005',
    category: 'covers',
    name: 'Обложка',
    model: 'Документ',
    material: 'LEATHER / GRAPHITE',
    color: 'Графитовый',
    price: 5200,
    description:
      'Обложка для паспорта со строгой геометрией. Два внутренних кармана удерживают документ, отдельный карман — для посадочного или карты.',
    specs: [
      { label: 'Материал', value: 'Кожа' },
      { label: 'Цвет', value: 'Графитовый' },
      { label: 'Размер', value: '135 × 97 мм' },
      { label: 'Формат', value: 'Паспорт РФ' },
      { label: 'Отделения', value: '3 кармана' },
    ],
    shots: 3,
  },
  {
    id: '006',
    category: 'accessories',
    name: 'Ключница',
    model: 'Петля',
    material: 'LEATHER / BROWN',
    color: 'Коричневый',
    price: 2900,
    status: 'new',
    description:
      'Петля для ключей на металлическом кольце. Сложенная вдвое полоса кожи закреплена заклёпкой.',
    specs: [
      { label: 'Материал', value: 'Кожа, металл' },
      { label: 'Цвет', value: 'Коричневый' },
      { label: 'Длина', value: '110 мм' },
      { label: 'Кольцо', value: 'Ø 30 мм' },
    ],
    shots: 3,
  },
  {
    id: '007',
    category: 'wallets',
    name: 'Портмоне',
    model: 'Клапан',
    material: 'LEATHER / BLACK',
    color: 'Чёрный',
    price: null,
    description:
      'Длинное портмоне с клапаном на кнопке. Купюры лежат без сгиба, внутри — отделения для карт и монет.',
    specs: [
      { label: 'Материал', value: 'Кожа, металл' },
      { label: 'Цвет', value: 'Чёрный' },
      { label: 'Размер', value: '190 × 95 мм' },
      { label: 'Застёжка', value: 'Кнопка' },
      { label: 'Отделения', value: 'Купюры, монеты, 8 карт' },
    ],
    shots: 3,
  },
  {
    id: '008',
    category: 'bags',
    name: 'Сумка через плечо',
    model: 'Модуль',
    material: 'LEATHER / ESPRESSO',
    color: 'Тёмно-коричневый',
    price: null,
    description:
      'Небольшая сумка с клапаном и регулируемым ремнём. Металлический замок на клапане, два отделения внутри.',
    specs: [
      { label: 'Материал', value: 'Кожа, металл' },
      { label: 'Цвет', value: 'Тёмно-коричневый' },
      { label: 'Размер', value: '240 × 190 × 70 мм' },
      { label: 'Ремень', value: 'Регулируемый' },
      { label: 'Застёжка', value: 'Металлический замок' },
    ],
    shots: 3,
  },
];

export const products = raw;

export const categoryById = (id: CategoryId) => categories.find((c) => c.id === id)!;

/** Артикул: BR-CH-001 */
export const article = (p: Product) => `${brand.articlePrefix}-${categoryById(p.category).code}-${p.id}`;

export const productImage = (p: Product, n = 1) => `products/obj-${p.id}-${n}`;

export const formatPrice = (p: Product) =>
  p.price == null ? 'Цена по запросу' : `${p.price.toLocaleString('ru-RU').replace(/ | /g, ' ')} ₽`;
