export const channel = 'https://t.me/photography'
export const contact = 'https://t.me/Peyman404'
export const chapters = ['top', 'lens', 'gallery', 'stories', 'community', 'about', 'collaborations', 'contact', 'final'] as const
export const nav = ['gallery', 'stories', 'community', 'about', 'contact'] as const
export const frames = [
  { src: 'dune', shape: 'wide' }, { src: 'street', shape: 'tall' },
  { src: 'portrait', shape: 'square' }, { src: 'architecture', shape: 'wide' },
  { src: 'wildlife', shape: 'tall' }, { src: 'documentary', shape: 'wide' },
  { src: 'fine-art', shape: 'square' }, { src: 'conceptual', shape: 'wide' },
] as const
export const storyFrames = [0, 1, 2] as const
export const pad = (n: number) => String(n).padStart(2, '0')
