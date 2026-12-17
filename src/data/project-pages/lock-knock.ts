import cover from '@/assets/projects/lock-knock/cover-horizontal.webp?url';
import poster from '@/assets/projects/lock-knock/cover-vertical.webp';
import scene from '@/assets/projects/lock-knock/lock-knock-screenshot-1.avif?url';
import creature from '@/assets/projects/lock-knock/lock-knock-screenshot-2.avif?url';
import lantern from '@/assets/projects/lock-knock/lock-knock-screenshot-3.avif?url';
import corridor from '@/assets/projects/lock-knock/lock-knock-screenshot-4.avif?url';
import chamber from '@/assets/projects/lock-knock/lock-knock-screenshot-5.avif?url';
import title from '@/assets/projects/lock-knock/title.webp?url';

export const lockKnockAssets = {
  cover,
  poster,
  title,
  screenshots: [scene, creature, lantern, corridor, chamber] as const,
};

export const promotionalVideo = {
  url: 'https://www.bilibili.com/video/BV1SwGN68EPs',
  embedUrl: 'https://player.bilibili.com/player.html?isOutside=true&aid=117014639216595&bvid=BV1SwGN68EPs&cid=40476018406&p=1&autoplay=0',
} as const;
