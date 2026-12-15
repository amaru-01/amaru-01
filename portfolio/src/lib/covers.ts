// Project cover images: drop `<slug>.png` (or .jpg/.webp) into src/assets/projects/ and the project's card
// and overview page pick it up. A project's slug is its case-study id, or its README title in kebab-case.
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*.{png,jpg,jpeg,webp}', { eager: true });

export function getCover(slug: string): ImageMetadata | undefined {
  const hit = Object.entries(images).find(([path]) => path.split('/').pop()!.replace(/\.[^.]+$/, '') === slug);
  return hit?.[1].default;
}
