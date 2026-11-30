<script lang="ts">
import I18nKey from '@i18n/i18nKey'
import { i18n } from '@i18n/translation'
import Icon from '@iconify/svelte/dist/Icon.svelte'
import { url } from '@utils/url-utils'
import { onMount } from 'svelte'

type PagefindResult = {
  url: string
  meta: {
    title: string
  }
  excerpt: string
}

type PagefindApi = {
  options: (options: { excerptLength: number }) => Promise<void>
  init: () => Promise<void> | void
  search: (keyword: string) => Promise<{
    results: Array<{
      data: () => Promise<PagefindResult>
    }>
  }>
}

declare global {
  interface Window {
    pagefind?: PagefindApi
  }
}

let keyword = ''
let isOpen = false
let result: PagefindResult[] = []
let searchError = ''
let hasSearched = false
let pagefindLoadPromise: Promise<PagefindApi | null> | null = null
let searchRequestId = 0
let searchInput: HTMLInputElement | null = null
export let hideMobileTrigger = false

$: activeQuery = keyword.trim()

const fakeResult: PagefindResult[] = [
  {
    url: url('/posts/project-overview/'),
    meta: {
      title: 'Ainekio Project Overview (Dev Preview)',
    },
    excerpt:
      'Pagefind search indexes built HTML during production builds (pnpm build).',
  },
]

async function loadPagefind() {
  if (!import.meta.env.PROD) return null
  if (window.pagefind) return window.pagefind

  if (!pagefindLoadPromise) {
    pagefindLoadPromise = (async () => {
      const scriptUrl = url('/pagefind/pagefind.js')
      const pagefind = (await import(
        /* @vite-ignore */ scriptUrl
      )) as PagefindApi
      await pagefind.options({ excerptLength: 20 })
      await pagefind.init()
      window.pagefind = pagefind
      return pagefind
    })().catch(error => {
      console.error('Search initialization failed:', error)
      searchError = 'Search is temporarily unavailable. Please try again.'
      pagefindLoadPromise = null
      return null
    })
  }

  return pagefindLoadPromise
}

function openPanel() {
  isOpen = true
  void loadPagefind()
  requestAnimationFrame(() => {
    searchInput?.focus()
    searchInput?.select()
  })
}

function closePanel() {
  isOpen = false
}

function togglePanel() {
  if (isOpen) {
    closePanel()
  } else {
    openPanel()
  }
}

function handleWindowKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen) {
    closePanel()
    return
  }

  const target = event.target as HTMLElement | null
  const isTyping =
    target?.tagName === 'INPUT' ||
    target?.tagName === 'TEXTAREA' ||
    target?.isContentEditable

  if (
    !isTyping &&
    ((event.key === 'k' && (event.metaKey || event.ctrlKey)) ||
      (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey))
  ) {
    event.preventDefault()
    openPanel()
  }
}

function handleWindowClick(event: MouseEvent) {
  if (!isOpen) return
  const target = event.target as Node | null
  const panel = document.getElementById('search-panel')
  const trigger = document.getElementById('search-switch')
  if (panel?.contains(target) || trigger?.contains(target)) return
  closePanel()
}

function stripHtml(text: string) {
  return String(text || '').replace(/<[^>]*>/g, '')
}

async function runSearch(query: string) {
  if (typeof document === 'undefined') return

  const normalizedKeyword = query.trim()
  const requestId = ++searchRequestId
  if (!normalizedKeyword) {
    result = []
    searchError = ''
    hasSearched = false
    return
  }

  let nextResults: PagefindResult[] = []
  searchError = ''

  if (import.meta.env.PROD) {
    const pagefind = await loadPagefind()
    if (!pagefind || requestId !== searchRequestId) return

    try {
      const response = await pagefind.search(normalizedKeyword)
      nextResults = await Promise.all(
        response.results.map(async item => {
          const pagefindResult = await item.data()
          pagefindResult.excerpt = stripHtml(pagefindResult.excerpt || '')
          return pagefindResult
        }),
      )
    } catch (error) {
      console.error('Search request failed:', error)
      searchError = 'Search could not be completed. Please try again.'
      return
    }
  } else {
    nextResults = fakeResult
  }

  if (requestId !== searchRequestId) return
  hasSearched = true
  result = nextResults
}

$: void runSearch(keyword)

onMount(() => {
  const onNavigate = () => closePanel()
  document.addEventListener('astro:page-load', onNavigate)
  document.addEventListener('merkin:page-load', onNavigate)
  return () => {
    document.removeEventListener('astro:page-load', onNavigate)
    document.removeEventListener('merkin:page-load', onNavigate)
  }
})
</script>

<svelte:window on:keydown={handleWindowKeydown} on:click={handleWindowClick} />

<!-- Compact search icon trigger (opens search panel on demand) -->
<button
  type="button"
  on:click={togglePanel}
  aria-label="Search"
  aria-expanded={isOpen}
  aria-controls="search-panel"
  title="Search (/)"
  id="search-switch"
  class:hidden={hideMobileTrigger}
  class:is-open={isOpen}
  class="search-trigger"
>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
</button>

<!-- On-demand search panel -->
<div
  id="search-panel"
  class:float-panel-closed={!isOpen}
  hidden={!isOpen}
  class="float-panel search-panel absolute w-[min(25rem,calc(100vw-1.5rem))] right-0 p-2.5"
>
  <div id="search-bar-inside" class="search-input-shell">
    <svg class="search-input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
    <input
      bind:this={searchInput}
      placeholder="Search docs, hardware, journal…"
      aria-label={i18n(I18nKey.search)}
      bind:value={keyword}
      on:focus={() => void loadPagefind()}
      class="search-input"
    />
    {#if keyword}
      <button
        type="button"
        aria-label="Clear search"
        on:click={() => { keyword = ''; searchInput?.focus() }}
        class="search-clear"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    {/if}
  </div>

  {#if !activeQuery && !result.length && !searchError}
    <p class="search-hint">
      Search reference guides, hardware specs, and build journal entries.
    </p>
  {/if}

  {#if searchError}
    <p role="status" class="px-2.5 py-2 text-sm text-[var(--primary)]">
      {searchError}
    </p>
  {/if}

  {#if activeQuery && hasSearched && !result.length && !searchError}
    <p role="status" class="px-2.5 py-2 text-xs text-slate-400">
      No matching pages found for “{activeQuery}”.
    </p>
  {/if}

  {#if result.length}
    <div class="max-h-[65vh] overflow-y-auto mt-2 space-y-0.5">
      {#each result as item}
        <a
          href={item.url}
          on:click={closePanel}
          class="search-result group"
        >
          <div class="search-result-title group-hover:text-[var(--primary)]">
            <span>{item.meta.title}</span>
            <Icon
              icon="fa6-solid:chevron-right"
              class="text-[0.65rem] shrink-0 text-[var(--primary)]"
            />
          </div>
          <div class="search-result-excerpt">
            {item.excerpt}
          </div>
        </a>
      {/each}
    </div>
  {/if}
</div>

<style>
  .search-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.3rem;
    height: 2.3rem;
    border-radius: var(--radius-control, 0.25rem);
    color: rgb(203 213 225 / 0.65);
    background: transparent;
    border: 0;
    cursor: pointer;
    transition:
      color 150ms ease,
      background-color 150ms ease,
      transform 120ms ease;
  }

  .search-trigger:hover,
  .search-trigger:focus-visible,
  .search-trigger.is-open {
    color: var(--primary);
    background: rgb(255 255 255 / 0.06);
    outline: none;
  }

  .search-trigger:active {
    transform: scale(0.92);
  }

  .search-panel {
    max-height: calc(100vh - 96px);
    overflow-y: auto;
    border-radius: var(--radius-card, 0.3125rem);
    border: 1px solid var(--hairline-accent, rgb(255 255 255 / 0.12));
    background: rgb(8 14 19 / 0.98);
    box-shadow: 0 18px 36px rgb(0 0 0 / 0.58);
    z-index: 60;
  }

  .search-input-shell {
    position: relative;
    display: flex;
    align-items: center;
    height: 2.4rem;
    border-radius: var(--radius-control, 0.25rem);
    background: rgb(3 7 11 / 0.85);
    border: 1px solid var(--hairline, rgb(255 255 255 / 0.08));
    transition: border-color 140ms ease;
  }

  .search-input-shell:focus-within {
    border-color: var(--hairline-accent, var(--primary));
  }

  .search-input-shell :global(.search-input-icon) {
    position: absolute;
    left: 0.7rem;
    pointer-events: none;
    color: rgb(148 163 184 / 0.7);
  }

  .search-input {
    width: 100%;
    height: 100%;
    padding: 0 2.1rem 0 2.2rem;
    font-size: 0.86rem;
    background: transparent;
    color: #e2e8f0;
    border: 0;
    outline: 0;
  }

  .search-input::placeholder {
    color: rgb(148 163 184 / 0.62);
  }

  .search-clear {
    position: absolute;
    right: 0.4rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.65rem;
    height: 1.65rem;
    border-radius: 3px;
    color: rgb(148 163 184 / 0.75);
    background: transparent;
    border: 0;
    cursor: pointer;
  }

  .search-clear:hover {
    color: #f8fafc;
    background: rgb(255 255 255 / 0.07);
  }

  .search-hint {
    padding: 0.55rem 0.45rem 0.15rem;
    font-size: 0.75rem;
    color: rgb(148 163 184 / 0.7);
  }

  .search-result {
    display: block;
    border-radius: var(--radius-control, 0.25rem);
    padding: 0.55rem 0.65rem;
    text-decoration: none;
    transition: background-color 140ms ease;
  }

  .search-result:hover {
    background: rgb(255 255 255 / 0.06);
  }

  .search-result-title {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: #e2e8f0;
    transition: color 140ms ease;
  }

  .search-result-excerpt {
    margin-top: 0.2rem;
    font-size: 0.76rem;
    line-height: 1.45;
    color: rgb(148 163 184 / 0.8);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
