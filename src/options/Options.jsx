import { useEffect, useState } from 'react'
import { getConfig, setConfig, DEFAULT_CONFIG } from '../lib/config'

import './Options.css'

export const Options = () => {
  const [endpoint, setEndpoint] = useState(DEFAULT_CONFIG.endpoint)
  const [prompt, setPrompt] = useState(DEFAULT_CONFIG.prompt)
  const [model, setModel] = useState(DEFAULT_CONFIG.model)
  const [status, setStatus] = useState('')

  useEffect(() => {
    getConfig().then((cfg) => {
      setEndpoint(cfg.endpoint)
      setPrompt(cfg.prompt)
      setModel(cfg.model)
    })
  }, [])

  const onSave = async () => {
    setStatus('')
    try {
      await setConfig({ endpoint, prompt, model })
      setStatus('Saved!')
      setTimeout(() => {
        setStatus('');
      }, 2000);
    } catch (e) {
      setStatus(e?.message || 'Failed to save')
    }
  }

  return (
    <main>
      <h3>Settings</h3>

      <div className="row">
        <label htmlFor="endpoint">Ollama Base URL</label>
        <input
          id="endpoint"
          type="url"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          placeholder="http://localhost:11434"
        />
      </div>

      <div className="row">
        <label htmlFor="model">Model</label>
        <input
          id="model"
          type="text"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          placeholder="llama3 or mistral etc"
        />
      </div>

      <div className="row">
        <label htmlFor="prompt">Prompt</label>
        <textarea
          id="prompt"
          rows={5}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>

      <div className="actions">
        <button onClick={onSave}>Save</button>
        <button onClick={() => { setEndpoint(DEFAULT_CONFIG.endpoint); setPrompt(DEFAULT_CONFIG.prompt); setModel(DEFAULT_CONFIG.model) }}>Reset defaults</button>
      </div>

      {status && <p role="status" className="subtle">{status}</p>}
    </main>
  )
}

export default Options
