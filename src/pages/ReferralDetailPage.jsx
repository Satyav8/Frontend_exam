import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar'
import '../styles/ReferralDetailPage.css'

const API = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'

function toDisplayDate(iso) {
  return iso ? iso.replace(/-/g, '/') : ''
}

function toUSD(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num)
}

export default function ReferralDetailPage() {
  const { id } = useParams()
  const [entry, setEntry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    async function loadDetail() {
      try {
        const token = Cookies.get('jwt_token')
        const res = await fetch(`${API}?id=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const json = await res.json()
        if (!res.ok) { setMissing(true); return }

        const d = json.data || json

        if (d && d.id !== undefined && String(d.id) === String(id)) {
          setEntry(d)
        } else if (d && Array.isArray(d.referrals) && d.referrals.length > 0) {
          const match = d.referrals.find(r => String(r.id) === String(id))
          match ? setEntry(match) : setMissing(true)
        } else if (Array.isArray(d) && d.length > 0) {
          const match = d.find(r => String(r.id) === String(id))
          match ? setEntry(match) : setMissing(true)
        } else if (d && d.referrals && !Array.isArray(d.referrals) && String(d.referrals.id) === String(id)) {
          setEntry(d.referrals)
        } else {
          setMissing(true)
        }
      } catch {
        setMissing(true)
      } finally {
        setLoading(false)
      }
    }
    loadDetail()
  }, [id])

  return (
    <div className="detail-page">
      <Navbar />
      <main className="detail-content">
        {loading && <p className="loading">Loading...</p>}

        {!loading && missing && (
          <div className="not-found-box">
            <h1>Referral not found</h1>
            <Link to="/" className="go-back">← Back to dashboard</Link>
          </div>
        )}

        {!loading && entry && (
          <>
            <Link to="/" className="go-back">← Back to dashboard</Link>

            <div className="page-top">
              <h1>Referral Details</h1>
              <p>Full information for this referral partner.</p>
            </div>

            <div className="info-card">
              <div className="card-top">
                <span className="partner-name">{entry.name}</span>
                <span className="service-tag">{entry.serviceName}</span>
              </div>

              <div className="divider" />

              <div className="info-rows">
                <div className="info-row">
                  <span className="row-key">Referral ID</span>
                  <span className="row-val">{entry.id}</span>
                </div>
                <div className="info-row">
                  <span className="row-key">Name</span>
                  <span className="row-val">{entry.name}</span>
                </div>
                <div className="info-row">
                  <span className="row-key">Service Name</span>
                  <span className="row-val">{entry.serviceName}</span>
                </div>
                <div className="info-row">
                  <span className="row-key">Date</span>
                  <span className="row-val">{toDisplayDate(entry.date)}</span>
                </div>
                <div className="info-row">
                  <span className="row-key">Profit</span>
                  <span className="row-val">{toUSD(entry.profit)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
