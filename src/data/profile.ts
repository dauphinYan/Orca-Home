import avatar from '@/assets/profile/i.webp?url';
import type { ContactLink, Profile } from './types';

export const profile: Profile = {
  name: 'Orca丶',
  github: 'https://github.com/dauphinYan',
  bilibili: 'https://space.bilibili.com/285301431',
  email: '584485321@qq.com',
  emailLabel: 'QQ Mail',
  gmail: 'dauphinyan03@gmail.com',
  abstract: '一个特别想做出自己游戏的菜鸟程序员，不擅长与人打交道、讨厌太多世俗规矩。',
  avatar,
};

export const contactLinks: readonly ContactLink[] = [
  { href: `mailto:${profile.email}`, label: profile.emailLabel, icon: 'mail' },
  { href: `mailto:${profile.gmail}`, label: 'Gmail' },
  { href: profile.bilibili, label: 'Bilibili', icon: 'tv', detail: profile.name },
  { href: profile.github, label: 'GitHub', icon: 'github', detail: 'dauphinYan' },
];
