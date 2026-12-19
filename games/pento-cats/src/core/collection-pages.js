// Keep bounded image/canvas batches even when hundreds of rewards are earned.
export const GALLERY_PAGE_SIZE = 24;
export function collectionPage(items, index = 0, size = GALLERY_PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.max(0, Math.min(pages - 1, Number.isFinite(index) ? Math.floor(index) : 0));
  return { page, pages, items: items.slice(page * size, (page + 1) * size) };
}
