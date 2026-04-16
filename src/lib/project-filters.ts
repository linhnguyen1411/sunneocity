import type { OverviewCategory, Property } from '../types';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function inferTypesFromCategory(category: OverviewCategory): Property['type'][] | null {
  const hay = normalizeText(`${category.slug} ${category.name}`);

  if (hay.includes('apartment') || hay.includes('chung cu') || hay.includes('can ho')) {
    return ['apartment'];
  }
  if (hay.includes('land') || hay.includes('dat nen')) {
    return ['land'];
  }
  if (hay.includes('nha pho') || hay.includes('house') || hay.includes('biet thu')) {
    return ['house', 'shophouse', 'warehouse'];
  }
  if (hay.includes('dat pho') || hay.includes('shophouse')) {
    return ['shophouse'];
  }
  if (hay.includes('kho xuong') || hay.includes('warehouse')) {
    return ['warehouse'];
  }
  if (category.contentType === 'real_estate_products') {
    return ['apartment', 'land', 'house', 'shophouse', 'warehouse'];
  }
  return null;
}

export function matchByCategorySlug(item: Property, slug: string): boolean {
  return typeof item.categorySlug === 'string' && item.categorySlug.trim() === slug;
}

export function filterPropertiesForCategory(
  properties: Property[],
  category: OverviewCategory,
  categoryTypes: Property['type'][] | null
): Property[] {
  return properties.filter((item) => {
    if (matchByCategorySlug(item, category.slug)) return true;
    if (!item.categorySlug && categoryTypes) return categoryTypes.includes(item.type);
    return false;
  });
}
