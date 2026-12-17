import { getCollection } from 'astro:content';

export async function getPublishedBlogPosts() {
  return (await getCollection('blog', ({ data }) => !data.draft))
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export const blogPlaceholders = [
  {
    title: '从一个想法开始做游戏',
    description: '记录把零散灵感整理成可执行原型的过程。',
    label: 'IDEAS',
  },
  {
    title: 'Unreal Engine 学习笔记',
    description: '持续整理引擎使用、C++ 与蓝图实践中的问题。',
    label: 'UNREAL',
  },
  {
    title: '独立开发的日常',
    description: '关于制作、踩坑与继续向前的一些碎片。',
    label: 'DEVLOG',
  },
];
