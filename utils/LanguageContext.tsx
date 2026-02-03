
import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'ru' | 'uz';

export const translations = {
  en: {
    // Header
    render3d: 'Render 3D',
    blueprint2d: 'Blueprint 2D',
    mode: 'Mode',
    // Dashboard
    totalPerimeter: 'Total Perimeter',
    totalSurface: 'Total Surface Area',
    walls: 'Walls',
    loop: 'Loop',
    closed: 'CLOSED',
    open: 'OPEN',
    viewEstimate: 'View Project Estimate',
    status: 'Status',
    segments: 'Segments',
    lineWall: 'Line Wall',
    arcWall: 'Arc Wall',
    // Wall Editor
    wallSurface: 'Wall Surface',
    editingId: 'Editing ID',
    tileColor: 'Tile Color',
    dimensions: 'Dimensions & Layout',
    horiz: 'Horiz',
    vert: 'Vert',
    pattern: 'Pattern Alignment',
    alignLeft: 'Align Left',
    center: 'Center',
    alignRight: 'Align Right',
    width: 'W',
    height: 'H',
    gap: 'Gap',
    bend: 'Bend Surface',
    straighten: 'Straighten',
    // Openings
    openings: 'Openings (Windows/Doors)',
    addDoor: 'Add Door',
    addWindow: 'Add Window',
    door: 'Door',
    window: 'Window',
    dist: 'Dist',
    sill: 'Sill',
    // Floor Editor
    floorSurface: 'Floor Surface',
    configFloor: 'Configuring Room Floor',
    tilesNeeded: 'Tiles Needed',
    floorColor: 'Floor Color',
    waste: 'Waste',
    tileW: 'Tile W',
    tileH: 'Tile H',
    // Estimate
    projectEstimate: 'Project Estimate',
    bom: 'Bill of Materials',
    totalSqm: 'Total SQM',
    totalTiles: 'Total Tiles',
    flooring: 'Flooring',
    tilesQty: 'Tiles Qty',
    wallSurfaces: 'Wall Surfaces',
    area: 'Area',
    tileSize: 'Tile Size',
    count: 'Count',
    wall: 'Wall',
    // Global
    globalHeight: 'Global Height'
  },
  ru: {
    render3d: '3D Вид',
    blueprint2d: 'Чертеж 2D',
    mode: 'Режим',
    totalPerimeter: 'Периметр',
    totalSurface: 'Площадь Стен',
    walls: 'Стены',
    loop: 'Контур',
    closed: 'ЗАМКНУТ',
    open: 'ОТКРЫТ',
    viewEstimate: 'Открыть Смету',
    status: 'Статус',
    segments: 'Сегменты',
    lineWall: 'Прямая',
    arcWall: 'Дуга',
    wallSurface: 'Поверхность Стены',
    editingId: 'ID Стены',
    tileColor: 'Цвет Плитки',
    dimensions: 'Размеры и Раскладка',
    horiz: 'Гориз.',
    vert: 'Верт.',
    pattern: 'Выравнивание',
    alignLeft: 'Слева',
    center: 'Центр',
    alignRight: 'Справа',
    width: 'Ш',
    height: 'В',
    gap: 'Шов',
    bend: 'Изгиб Стены',
    straighten: 'Выпрямить',
    openings: 'Проемы (Окна/Двери)',
    addDoor: 'Добавить Дверь',
    addWindow: 'Добавить Окно',
    door: 'Дверь',
    window: 'Окно',
    dist: 'Отступ',
    sill: 'Порог',
    floorSurface: 'Поверхность Пола',
    configFloor: 'Настройка Пола',
    tilesNeeded: 'Расход',
    floorColor: 'Цвет Пола',
    waste: 'Запас',
    tileW: 'Ширина',
    tileH: 'Высота',
    projectEstimate: 'Смета Проекта',
    bom: 'Ведомость материалов',
    totalSqm: 'Общая Площадь',
    totalTiles: 'Всего Плиток',
    flooring: 'Напольное покрытие',
    tilesQty: 'Кол-во',
    wallSurfaces: 'Стены',
    area: 'Площадь',
    tileSize: 'Размер',
    count: 'Штук',
    wall: 'Стена',
    globalHeight: 'Высота Стен'
  },
  uz: {
    render3d: '3D Ko\'rinish',
    blueprint2d: '2D Chizma',
    mode: 'Rejim',
    totalPerimeter: 'Perimetr',
    totalSurface: 'Umumiy Yuza',
    walls: 'Devorlar',
    loop: 'Kontur',
    closed: 'YOPIQ',
    open: 'OCHIQ',
    viewEstimate: 'Smetani Ko\'rish',
    status: 'Holat',
    segments: 'Segmentlar',
    lineWall: 'To\'g\'ri',
    arcWall: 'Yoy',
    wallSurface: 'Devor Yuzasi',
    editingId: 'ID Tahrirlash',
    tileColor: 'Kafel Rangi',
    dimensions: 'O\'lcham va Joylashuv',
    horiz: 'Goriz.',
    vert: 'Vert.',
    pattern: 'Tekislash',
    alignLeft: 'Chapga',
    center: 'Markaz',
    alignRight: 'O\'ngga',
    width: 'K',
    height: 'B',
    gap: 'Chok',
    bend: 'Egilish',
    straighten: 'To\'g\'rilash',
    openings: 'Oynalar va Eshiklar',
    addDoor: 'Eshik Qo\'shish',
    addWindow: 'Oyna Qo\'shish',
    door: 'Eshik',
    window: 'Oyna',
    dist: 'Masofa',
    sill: 'Ostona',
    floorSurface: 'Pol Yuzasi',
    configFloor: 'Polni Sozlash',
    tilesNeeded: 'Kafel Soni',
    floorColor: 'Pol Rangi',
    waste: 'Zahira',
    tileW: 'Kafel K',
    tileH: 'Kafel B',
    projectEstimate: 'Loyiha Smetasi',
    bom: 'Materiallar Ro\'yxati',
    totalSqm: 'Jami Kv.m',
    totalTiles: 'Jami Kafel',
    flooring: 'Pol Qoplamasi',
    tilesQty: 'Soni',
    wallSurfaces: 'Devor Yuzalari',
    area: 'Yuza',
    tileSize: 'O\'lcham',
    count: 'Dona',
    wall: 'Devor',
    globalHeight: 'Devor Balandligi'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: keyof typeof translations['en']) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
