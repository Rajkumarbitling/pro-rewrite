console.log('background is running')

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === 'COUNT') {
    console.log('background has received a message from popup, and count is ', request?.count)
  }

  if (request.type === 'CHECK_OLLAMA') {
    const baseUrl = (request?.endpoint || '').replace(/\/$/, '')
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3000)
    fetch(`${baseUrl}/api/version`, { method: 'GET', signal: controller.signal })
      .then((res) => {
        clearTimeout(timeoutId)
        sendResponse({ ok: res.ok })
      })
      .catch((err) => {
        clearTimeout(timeoutId)
        sendResponse({ ok: false, error: err?.message || 'Network error' })
      })
    return true
  }

  if (request.type === 'GENERATE') {
    const baseUrl = (request?.endpoint || '').replace(/\/$/, '')
    const { model = 'llama3.1', systemPrompt = '', userText = '' } = request || {}
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 20000)
    fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt: `${systemPrompt}\n\n${userText}`, stream: false }),
      signal: controller.signal,
    })
      .then(async (res) => {
        clearTimeout(timeoutId)
        if (!res.ok) {
          const text = await res.text().catch(() => '')
          sendResponse({ ok: false, error: `HTTP ${res.status}: ${text?.slice(0, 200)}` })
          return
        }
        const data = await res.json().catch(() => ({}))
        sendResponse({ ok: true, output: data?.response || '' })
      })
      .catch((err) => {
        clearTimeout(timeoutId)
        sendResponse({ ok: false, error: err?.message || 'Network error' })
      })
    return true
  }
})

// Install a DNR rule to strip problematic headers for local Ollama
chrome.runtime.onInstalled.addListener(() => {
  try {
    const rule = {
      id: 1,
      priority: 1,
      action: {
        type: 'modifyHeaders',
        requestHeaders: [
          { header: 'origin', operation: 'remove' },
          { header: 'sec-fetch-site', operation: 'remove' },
          { header: 'sec-fetch-mode', operation: 'remove' },
          { header: 'sec-fetch-dest', operation: 'remove' },
          { header: 'sec-fetch-storage-access', operation: 'remove' },
        ],
      },
      condition: {
        urlFilter: 'http://localhost:11434/',
        resourceTypes: ['xmlhttprequest']
      },
    }
    chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: [1], addRules: [rule] })
  } catch (e) {
    console.warn('Failed to install DNR rule', e)
  }
})
