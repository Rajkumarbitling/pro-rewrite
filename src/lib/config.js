export const DEFAULT_CONFIG = {
  endpoint: 'http://localhost:11434',
  prompt: 'Please rewrite the following text in a professional tone, without adding any extra content. Do not reply asking any questions.',
  model: 'llama3.2'
}

export async function getConfig() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['endpoint', 'prompt', 'model'], (result) => {
      const endpoint = (result.endpoint || DEFAULT_CONFIG.endpoint).replace(/\/$/, '')
      const prompt = result.prompt || DEFAULT_CONFIG.prompt
      const model = result.model || DEFAULT_CONFIG.model
      resolve({ endpoint, prompt, model })
    })
  })
}

export async function setConfig(newConfig) {
  const payload = {}
  if (typeof newConfig.endpoint === 'string') {
    payload.endpoint = newConfig.endpoint.trim().replace(/\/$/, '')
  }
  if (typeof newConfig.prompt === 'string') {
    payload.prompt = newConfig.prompt
  }
  if (typeof newConfig.model === 'string') {
    payload.model = newConfig.model.trim()
  }
  return new Promise((resolve) => {
    chrome.storage.sync.set(payload, () => resolve())
  })
}
