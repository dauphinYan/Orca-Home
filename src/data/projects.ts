import lockCover from '@/assets/projects/lock-knock/cover-horizontal.webp?url';
import seerCover from '@/assets/projects/seer-assistant/seer-assistant-screenshot.webp?url';
import swordCover from '@/assets/projects/sword-world/screenshot-swordworld.avif?url';
import { routes } from '@/config/routes';
import type { Project } from './types';

export const projects: readonly Project[] = [
  {
    title: '剑与世界',
    key: 'sword',
    tags: ['Unreal Engine 5.4', '单人开发', 'Boss 战'],
    description: '历时两个月，使用 Unreal Engine 5.4 单人开发，实现完整 Boss 战流程。',
    image: swordCover,
    href: 'https://my.feishu.cn/wiki/TDeIwEf2KiTYllkMu9ucVNFensh',
    status: '重点作品',
  },
  {
    title: '洛克的迷宫',
    key: 'lockknock',
    tags: ['Unreal Engine', '探索', '迷宫', '角色扮演'],
    description: '探索克苏鲁风格的诡异迷宫，躲避恶灵与怪物的追杀。',
    image: lockCover,
    href: routes.lockKnock,
    status: null,
  },
  {
    title: '赛尔号记牌器',
    key: 'seer',
    tags: ['逆向', 'QT'],
    description: '游戏辅助，通过抓取网络数据包，解析数据，实现对战信息记录，帮助新手玩家。',
    image: seerCover,
    href: null,
    status: '累计下载 3000+ 次',
    links: [
      { label: '下载', href: 'https://dauphinyan.lanzoub.com/b00b4xu1ef', password: 'hggz' },
      { label: '学习文章', href: 'https://dolphindream.cn/article/blog/seer-protocol-analysis/', password: null },
    ],
  },
];

export function getProject(key: string): Project {
  const project = projects.find(item => item.key === key);

  if (!project) {
    throw new Error(`Unknown project key: ${key}`);
  }

  return project;
}
