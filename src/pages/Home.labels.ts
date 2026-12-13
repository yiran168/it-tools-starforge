// Short labels for the home-only controls. Keep each row in the same order.
function copy(draw: string, again: string, dismiss: string, pause: string, play: string, top: string) {
  return { draw, again, dismiss, pause, play, top };
}

const labels: Record<string, ReturnType<typeof copy>> = {
  zh: copy('抽一张工具票', '再抽一张', '收起工具票', '暂停横幅动画', '播放横幅动画', '回到顶部'),
  en: copy('Pick a tool', 'Pick another', 'Dismiss suggestion', 'Pause banner animation', 'Play banner animation', 'Back to top'),
  de: copy('Tool auslosen', 'Erneut ziehen', 'Vorschlag schließen', 'Banner anhalten', 'Banner abspielen', 'Nach oben'),
  es: copy('Al azar', 'Elegir otra', 'Cerrar sugerencia', 'Pausar animación', 'Reproducir animación', 'Volver arriba'),
  fr: copy('Au hasard', 'Autre outil', 'Fermer la suggestion', 'Arrêter l’animation', 'Lire l’animation', 'Retour en haut'),
  no: copy('Velg tilfeldig', 'Velg et nytt', 'Lukk forslag', 'Stopp animasjonen', 'Spill av animasjonen', 'Til toppen'),
  pt: copy('Sortear', 'Sortear outra', 'Fechar sugestão', 'Pausar animação', 'Reproduzir animação', 'Voltar ao topo'),
  uk: copy('Навмання', 'Інший варіант', 'Закрити підказку', 'Призупинити анімацію', 'Відтворити анімацію', 'Нагору'),
  vi: copy('Chọn ngẫu nhiên', 'Chọn công cụ khác', 'Đóng đề xuất', 'Tạm dừng hoạt ảnh', 'Phát hoạt ảnh', 'Về đầu trang'),
};

export function homeLabels(locale: string) {
  return labels[locale.split('-')[0]] ?? labels.en;
}
