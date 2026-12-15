// Project cover images: drop `<slug>.png` (or .jpg/.webp) into src/assets/projects/ and the project's card
// and overview page pick it up. A project's slug is its case-study id, or its README title in kebab-case.
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*.{png,jpg,jpeg,webp}', { eager: true });

const shots = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*/*.{png,jpg,jpeg,webp}', { eager: true });

/** Extra screens for a project's overview page: every image in src/assets/projects/<slug>/, in file-name order. */
export function getGallery(slug: string): { src: ImageMetadata; caption: string }[] {
  return Object.entries(shots)
    .filter(([path]) => path.split('/').at(-2) === slug)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, mod]) => {
      const name = path.split('/').pop()!.replace(/\.[^.]+$/, '').replace(/^\d+-/, '').replace(/-/g, ' ');
      return { src: mod.default, caption: name.charAt(0).toUpperCase() + name.slice(1) };
    });
}

export function getCover(slug: string): ImageMetadata | undefined {
  const hit = Object.entries(images).find(([path]) => path.split('/').pop()!.replace(/\.[^.]+$/, '') === slug);
  return hit?.[1].default;
}
