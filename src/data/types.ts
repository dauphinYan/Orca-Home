export interface Profile {
  name: string;
  github: string;
  bilibili: string;
  email: string;
  emailLabel: string;
  gmail: string;
  abstract: string;
  avatar: string;
}

export interface ContactLink {
  href: string;
  label: string;
  icon?: string;
  detail?: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  password: string | null;
}

export interface Project {
  key: string;
  title: string;
  tags: string[];
  description: string;
  image: string;
  href: string | null;
  status: string | null;
  links?: ProjectLink[];
}

export interface Skill {
  name: string;
  image: string;
  darkImage: string | null;
  invertInDarkMode?: boolean;
}

export interface BlogPlaceholder {
  title: string;
  description: string;
  label: string;
}
