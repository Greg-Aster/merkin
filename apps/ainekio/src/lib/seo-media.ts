import { url } from '../utils/url-utils'
import {
  type CanonicalVideoMeta,
  extractEmbeddedVideoMeta,
  videoMetaBySrc,
} from './video-catalog'

export type { CanonicalVideoMeta }

export function getVideoMetaBySrc(src: string): CanonicalVideoMeta | undefined {
  return videoMetaBySrc.get(src) as CanonicalVideoMeta | undefined
}

export function extractPostVideos(markdownBody: string): CanonicalVideoMeta[] {
  return extractEmbeddedVideoMeta(markdownBody) as CanonicalVideoMeta[]
}

export function toVideoObjectJsonLd(video: CanonicalVideoMeta, site: URL | string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.caption,
    contentUrl: new URL(url(video.src), site).href,
    thumbnailUrl: new URL(url(video.poster), site).href,
    uploadDate: `${video.date}T00:00:00Z`,
    duration: `PT${Math.max(1, Math.round(video.duration))}S`,
  }
}

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@Ainekio'

export const REPO_URLS = [
  'https://github.com/Greg-Aster/Ainekio-bot',
  'https://github.com/Greg-Aster/ainekio-os',
  'https://github.com/Greg-Aster/ainekio-engine',
] as const

export const SAME_AS_URLS = [
  YOUTUBE_CHANNEL_URL,
  'https://simulator.ainek.io',
  ...REPO_URLS,
] as const

export function buildOrganizationJsonLd(site: URL | string) {
  const origin = new URL('/', site).href
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': new URL('/#organization', site).href,
    name: 'Ainekio',
    alternateName: ['Ainekio Quadruped Robot', 'Ainekio OS'],
    url: origin,
    logo: {
      '@type': 'ImageObject',
      url: new URL(url('/assets/avatar/avatar.webp'), site).href,
      width: 512,
      height: 512,
    },
    description:
      '3D-printed quadruped companion robots, 500 Hz WebGL MuJoCo simulator, and local-first Ainekio OS.',
    email: 'greg@ainek.io',
    sameAs: [...SAME_AS_URLS],
  }
}

export interface YouTubeVideoJsonLdInput {
  id: string
  title: string
  description?: string
  uploadDate?: string
  duration?: string
  thumbnailUrl?: string
}

export function toYouTubeVideoObjectJsonLd(
  video: YouTubeVideoJsonLdInput,
  site: URL | string,
) {
  const normalizedUploadDate = video.uploadDate
    ? video.uploadDate.includes('T')
      ? video.uploadDate
      : `${video.uploadDate}T00:00:00Z`
    : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description || video.title,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
    thumbnailUrl: video.thumbnailUrl
      ? [new URL(video.thumbnailUrl, site).href]
      : [
          `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`,
          `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
        ],
    ...(normalizedUploadDate ? { uploadDate: normalizedUploadDate } : {}),
    ...(video.duration ? { duration: video.duration } : {}),
    publisher: {
      '@id': new URL('/#organization', site).href,
    },
  }
}
