import codexIcon from '@/assets/icons/codex.svg?url';
// Legacy source images lack metadata that Astro can decode, so retain bundled URLs.
import cppIcon from '@/assets/icons/cpp.webp?url';
import opencodeDarkIcon from '@/assets/icons/opencode-dark.svg?url';
import opencodeIcon from '@/assets/icons/opencode.svg?url';
import unrealIcon from '@/assets/icons/unreal.webp?url';
import type { Skill } from './types';

export const skills: readonly Skill[] = [
  { name: 'Unreal Engine', image: unrealIcon, darkImage: null, invertInDarkMode: true },
  { name: 'C++', image: cppIcon, darkImage: null },
  { name: 'Codex', image: codexIcon, darkImage: null },
  { name: 'Open Code', image: opencodeIcon, darkImage: opencodeDarkIcon },
];
