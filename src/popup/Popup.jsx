import { useState, useEffect, useMemo } from 'react'
import { getConfig, DEFAULT_CONFIG } from '../lib/config'

import './Popup.css'

export const Popup = () => {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [healthy, setHealthy] = useState(null)
  const [config, setConfigState] = useState(DEFAULT_CONFIG)
  const [copied, setCopied] = useState(false)

  const statusColor = useMemo(() => {
    if (healthy === true) return '#16a34a' // green
    if (healthy === false) return '#dc2626' // red
    return '#9ca3af' // gray
  }, [healthy])

  useEffect(() => {
    getConfig().then((cfg) => {
      setConfigState(cfg)
      chrome.runtime.sendMessage({ type: 'CHECK_OLLAMA', endpoint: cfg.endpoint }, (res) => {
        setHealthy(res?.ok === true)
      })
    })
  }, [])

  const onRewrite = async () => {
    setError('')
    setOutput('')
    if (!input.trim()) {
      setError('Please enter some text to rewrite.')
      return
    }
    setLoading(true)
    const { endpoint, prompt, model } = config
    const res = await new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: 'GENERATE', endpoint, model, systemPrompt: prompt, userText: input },
        (r) => resolve(r || { ok: false, error: 'No response' })
      )
    })
    setLoading(false)
    if (!res.ok) {
      setError(res.error || 'Failed to generate.')
      return
    }
    setOutput(res.output)
  }

  const onCopyClick = () => {
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const openOptions = () => chrome.runtime.openOptionsPage()

  return (
    <main>
      <header>
        <h3 className="header-title">Pro Rewrite</h3>
        <div title={healthy ? 'LLM healthy' : healthy === false ? 'LLM unreachable' : 'Checking...'} className="status">
          <span aria-label={healthy ? 'LLM online' : 'LLM offline'} role="status" className={`status-dot ${healthy === true ? 'status-ok' : healthy === false ? 'status-bad' : 'status-unknown'}`} style={{ background: statusColor }} />
          <button onClick={openOptions} aria-label="Open settings">⚙️</button>
        </div>
      </header>
      <div>
        <label htmlFor="input">Input text</label>
        <textarea
          id="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          className="field"
          aria-invalid={!!error}
        />

        <div className="actions">
          <button onClick={onRewrite} disabled={loading}>
            {loading ? 'Rewriting…' : 'Rewrite'}
          </button>
          <button onClick={onCopyClick} disabled={!output} aria-live="polite">
            {copied ? 'Copied' : 'Copy output'}
          </button>
        </div>

        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}

        <label htmlFor="output" className="label-output">Output</label>
        <textarea id="output" value={output} readOnly rows={6} className="field" />
      </div>

      <p className="subtle subtle-footnote">
        Using <code>{config.model}</code> via Ollama at <code>{config.endpoint}</code>
      </p>
    </main>
  )
}

export default Popup
