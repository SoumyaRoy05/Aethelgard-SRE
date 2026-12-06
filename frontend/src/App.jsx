import { useEffect, useState } from 'react'

// Base URL of the FastAPI backend served by Uvicorn
const API_URL = 'http://127.0.0.1:8001'

function App() {

  //--------------------------------- States ---------------------------------

  // health status
  // Starts as null; stores the JSON returned by GET /health.
  const [health, setHealth] = useState(null)

  // error status
  // Starts as ''; stores any connection error message.
  const [error, setError] = useState('')

  // loading status
  // Starts as true; tracks whether /health is still loading.
  const [loading, setLoading] = useState(true)

  // input message
  // Starts as 'Hello Aethelgard'; stores what you type in the input box.
  const [input, setInput] = useState('Hello Aethelgard')

  // echo response
  // Starts as null; stores the JSON returned by POST /echo.
  const [reply, setReply] = useState(null)


  //--------------------------------- API Actions ---------------------------------

  // Fetch backend health status from FastAPI's /health endpoint
  const checkHealth = async () => {
    setLoading(true) // Sets loading = true
    setError('') // Clears old errors

    // Sends GET /health to FastAPI
    try {
      const res = await fetch(`${API_URL}/health`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setHealth(await res.json()) // On success, saves the JSON into health
    }
    // When Try fails; Clears health and saves the error message
    catch (err) {
      setHealth(null)
      setError(err.message || 'Failed to connect to backend')
    }
    // Sets loading = false when done
    finally {
      setLoading(false)
    }
  }


  // Send a message to FastAPI's POST /echo endpoint and show the response
  const sendMessage = async () => {
    setError('') // Clears old errors

    // Sends POST /echo with your input JSON and saves the response into reply
    try {
      const res = await fetch(`${API_URL}/echo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      })
      // Checks if FastAPI returned an HTTP error (like 404 or 500) and throws an error manually,
      // since fetch() only auto-throws on network failures
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setReply(await res.json())
    }
    // When Try fails; Clear reply and saves the error message
    catch (err) {
      setError(err.message || 'Failed to send message')
    }
  }


  // Runs checkHealth () once when the frontend loads for the first time
  useEffect(() => {
    checkHealth()
  }, [])


  //--------------------------------- DESIGNING FRONTEND ---------------------------------

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0f172a',
      color: '#f8fafc',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '560px',
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '12px',
        padding: '28px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Aethelgard AI-SRE</h1>
          <span style={{
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: 600,
            backgroundColor: health ? '#065f46' : '#7f1d1d',
            color: health ? '#6ee7b7' : '#fca5a5'
          }}>
            {loading ? 'CHECKING...' : health ? 'CONNECTED' : 'OFFLINE'}
          </span>
        </div>

        <div style={{ backgroundColor: '#0f172a', borderRadius: '8px', padding: '12px', marginBottom: '16px', fontFamily: 'monospace', fontSize: '0.9rem' }}>
          {loading && <span>Checking backend health...</span>}
          {!loading && health && <pre style={{ margin: 0 }}>{JSON.stringify(health, null, 2)}</pre>}
          {!loading && error && <span style={{ color: '#fca5a5' }}>Error: {error}</span>}
        </div>

        <button onClick={checkHealth} style={{ backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 14px', cursor: 'pointer', marginBottom: '20px' }}>
          Refresh Health
        </button>

        {/* Interactive POST /echo test */}
        <div style={{ borderTop: '1px solid #334155', paddingTop: '16px' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid #334155', backgroundColor: '#0f172a', color: '#f8fafc' }}
            />
            <button onClick={sendMessage} style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 14px', cursor: 'pointer', fontWeight: 600 }}>
              Send to Backend
            </button>
          </div>
          {reply && (
            <pre style={{ margin: 0, backgroundColor: '#0f172a', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', color: '#6ee7b7' }}>
              {JSON.stringify(reply, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
