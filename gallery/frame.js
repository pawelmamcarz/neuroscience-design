// The one script tag the gallery adds to a copied fixture page. It runs before the page's own script.
// Inside the gallery it hands the page's requests to the simulated server of the surrounding page.
// Anywhere else it refuses them, so a copied page never asks anything of a network.
(() => {
  let host = null
  try { host = parent !== window && parent.playTheBug ? parent.playTheBug : null } catch {}
  if (!host) {
    window.fetch = () => Promise.reject(new TypeError('Failed to fetch'))
    // Opened as a page of its own, it leads to the gallery, where it can be played.
    if (parent === window) location.replace(new URL('.', document.currentScript.src).href)
    return
  }
  const slot = frameElement.dataset.slot
  // A draft store per example, so the two versions never read each other's values.
  Object.defineProperty(window, 'sessionStorage', {configurable: true, value: host.storage(slot)})
  window.fetch = (input, init) => host.request(slot, String(input), init || {})
  addEventListener('hashchange', () => host.moved(slot, location.hash))
  // The gallery's look for the example: font, spacing, and a disabled button that reads as disabled.
  const style = document.createElement('style')
  style.textContent = host.css
  document.head.append(style)
  const live = node => {
    const mode = node.getAttribute('aria-live')
    const role = (node.getAttribute('role') || '').trim().split(/\s+/)[0]
    return mode !== 'off' && (mode === 'polite' || mode === 'assertive' || ['status', 'alert', 'log'].includes(role) || node.tagName === 'OUTPUT')
  }
  addEventListener('DOMContentLoaded', () => {
    // Status regions that are on the page before anything changes. Text that changes inside one of them, while it
    // is still such a region, is reported. This is a fact about the markup, not what a screen reader says.
    const regions = [...document.querySelectorAll('[role], [aria-live], output')].filter(live)
    new MutationObserver(records => {
      const changed = new Set()
      for (const record of records) {
        if (record.type === 'attributes') continue
        const node = record.target.nodeType === 1 ? record.target : record.target.parentElement
        const region = regions.find(candidate => candidate.isConnected && candidate.contains(node) && live(candidate))
        if (region) changed.add(region)
      }
      for (const region of changed) if (region.textContent.trim()) host.announced(slot, region.textContent.trim())
      host.changed(slot)
    }).observe(document.documentElement, {subtree: true, childList: true, characterData: true, attributes: true})
    addEventListener('input', () => host.changed(slot))
    new ResizeObserver(() => host.sized(slot, document.documentElement.offsetHeight)).observe(document.documentElement)
    host.ready(slot)
  })
})()
