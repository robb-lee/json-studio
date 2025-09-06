export function filterJson(data: any, query: string): any | undefined {
  const needle = query.toLowerCase()
  const hasMatch = (v: any): boolean => {
    try { return JSON.stringify(v).toLowerCase().includes(needle) } catch { return false }
  }

  if (data === null || typeof data !== 'object') {
    return hasMatch(data) ? data : undefined
  }

  if (Array.isArray(data)) {
    const kept = data.filter((item) => hasMatch(item))
    return kept.length ? kept : undefined
  }

  const out: Record<string, any> = {}
  let matched = false
  for (const [k, v] of Object.entries(data)) {
    if (Array.isArray(v)) {
      const fa = filterJson(v, query)
      if (fa !== undefined) { out[k] = fa; matched = true; continue }
    } else if (v !== null && typeof v === 'object') {
      const fo = filterJson(v, query)
      if (fo !== undefined) { out[k] = fo; matched = true; continue }
    }
    if (k.toLowerCase().includes(needle) || hasMatch(v)) { out[k] = v; matched = true }
  }
  return matched ? out : undefined
}

