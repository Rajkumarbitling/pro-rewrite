function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('Request timed out')), ms)
    promise
      .then((value) => {
        clearTimeout(id)
        resolve(value)
      })
      .catch((error) => {
        clearTimeout(id)
        reject(error)
      })
  })
}

export async function checkOllamaHealthy(baseUrl) {
  const url = `${baseUrl.replace(/\/$/, '')}/api/version`
  try {
    const res = await withTimeout(fetch(url, { method: 'GET' }), 3000)
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e?.message || 'Network error' }
  }
}
