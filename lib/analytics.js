const configuredCounter = process.env.NEXT_PUBLIC_METRIKA_ID || '115509172'
export const metrikaId = /^[1-9]\d*$/.test(configuredCounter) ? Number(configuredCounter) : 0

export function track(event, entry) {
  if (!metrikaId || typeof window === 'undefined') return
  const send = () => window.ym?.(metrikaId, 'reachGoal', event, { url: entry?.url })
  if (window.ym) send()
  else window.addEventListener('shoria:metrika', send, { once: true })
}
