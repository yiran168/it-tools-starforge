// The rest of the labels come from the existing Vue I18n catalog.
function labels(
  tools: string, groups: string, recent: string, categories: string, grid: string, list: string,
  empty: string, noFavorites: string, noHistory: string, reset: string, clear: string, clearSearch: string, reorder: string,
) {
  return { tools, groups, recent, categories, grid, list, empty, noFavorites, noHistory, reset, clear, clearSearch, reorder };
}

const translations: Record<string, ReturnType<typeof labels>> = {
  zh: labels('款工具', '个分类', '最近使用', '全部分类', '网格视图', '列表视图',
    '没有匹配的工具', '点工具卡片上的心形，收藏常用工具。', '打开过的工具会出现在这里。', '显示全部工具', '清空记录', '清除搜索',
    '聚焦六点手柄后，用左右方向键调整顺序。'),
  en: labels('tools', 'categories', 'Recent', 'All categories', 'Grid view', 'List view',
    'No matching tools', 'Use the heart on a tool to save it here.', 'Tools you open will appear here.', 'Show all tools', 'Clear history', 'Clear search',
    'Focus the grip and use ← or → to reorder.'),
  de: labels('Tools', 'Kategorien', 'Zuletzt genutzt', 'Alle Kategorien', 'Raster', 'Liste',
    'Keine Treffer', 'Speichere Tools über das Herzsymbol.', 'Hier findest du deine zuletzt genutzten Tools.', 'Alle Tools anzeigen', 'Verlauf löschen', 'Suche löschen',
    'Am Griff mit ← oder → neu anordnen.'),
  es: labels('herramientas', 'categorías', 'Recientes', 'Todas las categorías', 'Cuadrícula', 'Lista',
    'Sin resultados', 'Usa el corazón para guardar herramientas aquí.', 'Aquí verás las herramientas que abras.', 'Ver todas', 'Borrar historial', 'Borrar búsqueda',
    'En el asa, usa ← o → para reordenar.'),
  fr: labels('outils', 'catégories', 'Récents', 'Toutes les catégories', 'Grille', 'Liste',
    'Aucun résultat', 'Cliquez sur le cœur pour ajouter un favori.', 'Les outils ouverts apparaîtront ici.', 'Afficher tout', 'Effacer l’historique', 'Effacer la recherche',
    'Sur la poignée, utilisez ← ou → pour réorganiser.'),
  no: labels('verktøy', 'kategorier', 'Nylige', 'Alle kategorier', 'Rutenett', 'Liste',
    'Ingen treff', 'Bruk hjertet til å lagre favoritter.', 'Verktøyene du åpner, vises her.', 'Vis alle', 'Tøm logg', 'Tøm søk',
    'Bruk ← eller → på håndtaket for å endre rekkefølgen.'),
  pt: labels('ferramentas', 'categorias', 'Recentes', 'Todas as categorias', 'Grade', 'Lista',
    'Nenhum resultado', 'Use o coração para salvar favoritos.', 'As ferramentas que você abrir aparecerão aqui.', 'Mostrar tudo', 'Limpar histórico', 'Limpar busca',
    'Na alça, use ← ou → para reordenar.'),
  uk: labels('інструментів', 'категорій', 'Нещодавні', 'Усі категорії', 'Сітка', 'Список',
    'Нічого не знайдено', 'Натисніть на серце, щоб додати інструмент до обраних.', 'Тут з’являться відкриті інструменти.', 'Усі інструменти', 'Очистити історію', 'Очистити пошук',
    'На маркері змінюйте порядок клавішами ← або →.'),
  vi: labels('công cụ', 'danh mục', 'Gần đây', 'Tất cả danh mục', 'Dạng lưới', 'Dạng danh sách',
    'Không có kết quả', 'Nhấn trái tim để lưu công cụ.', 'Công cụ bạn mở sẽ xuất hiện ở đây.', 'Hiển thị tất cả', 'Xóa lịch sử', 'Xóa tìm kiếm',
    'Chọn tay nắm rồi dùng ← hoặc → để đổi thứ tự.'),
};

export function catalogCopy(locale: string) {
  return translations[locale.split('-')[0]] ?? translations.en;
}
