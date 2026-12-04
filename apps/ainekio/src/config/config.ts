import { DARK_MODE } from '@constants/constants.ts'
import type {
  LicenseConfig,
  NavBarConfig,
  ProfileConfig,
  SiteConfig,
} from '../types/config'

export const siteConfig: SiteConfig = {
  title: 'Ainekio',
  subtitle: '3D-Printed Quadruped Robot Companion, Web Simulator & Ainekio OS',
  enablePostFooterNav: true,
  lang: 'en',
  themeColor: {
    hue: 190,
    fixed: false,
  },
  transparency: 0.9,
  defaultTheme: DARK_MODE,
  themeLock: DARK_MODE,
  enableAdmin: false,
  enableSpecialPageFeatures: false,
  sidebar: {
    enable: false,
  },
  banner: {
    enable: false,
    src: '/assets/ainekio/2026-10-12-refresh/render-front.webp',
    position: 'center',
    credit: {
      enable: false,
      text: 'Ainekio V2 shell design.',
      url: '',
    },
  },
  toc: {
    enable: true,
    depth: 3,
    minHeadings: 3,
  },
  rightRail: {
    enable: false,
    showOnHome: false,
    showOnPostsWithoutToc: false,
    stickyTop: '3.5rem',
  },
  favicon: [],
}

export const navBarConfig: NavBarConfig = {
  links: [
    { name: 'Simulator', url: 'https://simulator.ainek.io/', external: true },
    {
      name: 'Articles',
      url: '/archive/',
      matchPaths: ['/archive/', '/posts/', '/updates/'],
      dropdown: [
        { name: 'Reference Library', url: '/archive/?kind=reference' },
        { name: 'Build Journal', url: '/updates/' },
      ],
    },
    { name: 'Gallery', url: '/gallery/' },
    { name: 'About', url: '/about/' },
  ],
  iconLinks: [
    {
      name: 'YouTube',
      url: 'https://www.youtube.com/@Ainekio',
      icon: 'fa6-brands:youtube',
      external: true,
    },
    {
      name: 'GitHub',
      url: 'https://github.com/Greg-Aster/Ainekio-bot',
      icon: 'fa6-brands:github',
      external: true,
    },
  ],
}

export const profileConfig: ProfileConfig = {
  avatar: '/assets/ainekio/2026-10-12-refresh/render-front.webp',
  name: 'Ainekio',
  bio: 'Technical documentation and progress notes for Ainekio, a custom 12-servo ESP32-P4 quadruped robot paired with Ainekio OS.',
  links: [
    {
      name: 'YouTube (@Ainekio)',
      icon: 'fa6-brands:youtube',
      url: 'https://www.youtube.com/@Ainekio',
    },
    {
      name: 'Ainekio-bot',
      icon: 'fa6-brands:github',
      url: 'https://github.com/Greg-Aster/Ainekio-bot',
    },
    {
      name: 'Ainekio OS',
      icon: 'fa6-brands:github',
      url: 'https://github.com/Greg-Aster/ainekio-os',
    },
    {
      name: 'Contact Greg',
      icon: 'fa6-solid:envelope',
      url: 'mailto:greg@ainek.io',
    },
  ],
  avatarFilename: 'assembly-september-20.webp',
}

export const licenseConfig: LicenseConfig = {
  enable: true,
  name: 'CC BY-NC-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
}
