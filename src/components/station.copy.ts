const stations: Record<string, { focus: string; restore: string; open: string; close: string; groups: string }> = {
  de: { focus: 'Fokus', restore: 'Bilder zeigen', open: 'Alle öffnen', close: 'Alle schließen', groups: 'Kategorien' },
  en: { focus: 'Focus', restore: 'Show art', open: 'Expand all', close: 'Collapse all', groups: 'Categories' },
  es: { focus: 'Enfocar', restore: 'Ver arte', open: 'Expandir todo', close: 'Contraer todo', groups: 'Categorías' },
  fr: { focus: 'Focus', restore: 'Voir le décor', open: 'Tout déplier', close: 'Tout replier', groups: 'Catégories' },
  no: { focus: 'Fokus', restore: 'Vis bilder', open: 'Utvid alle', close: 'Skjul alle', groups: 'Kategorier' },
  pt: { focus: 'Foco', restore: 'Ver arte', open: 'Expandir tudo', close: 'Recolher tudo', groups: 'Categorias' },
  uk: { focus: 'Фокус', restore: 'Ілюстрації', open: 'Розгорнути все', close: 'Згорнути все', groups: 'Категорії' },
  vi: { focus: 'Tập trung', restore: 'Hiện tranh', open: 'Mở tất cả', close: 'Thu gọn tất cả', groups: 'Danh mục' },
  zh: { focus: '专注', restore: '显示插画', open: '全部展开', close: '全部收起', groups: '工具分类' },
};

export function stationCopy(locale: string) {
  return stations[locale] ?? stations.en;
}
