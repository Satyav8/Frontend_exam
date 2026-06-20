import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar'
import '../styles/DashboardPage.css'

const API = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'
const PER_PAGE = 10

const ICONS = ['$', '≡', '🔗', '⏳', '%', '🏅', '👥', '⇄']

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

export default function DashboardPage() {
  const [info, setInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [fetchErr, setFetchErr] = useState('')
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('desc')
  const [page, setPage] = useState(1)
  const nav = useNavigate()

  const loadReferrals = useCallback(async (q, sort, isFirst = false) => {
    if (isFirst) setLoading(true)
    else setRefreshing(true)
    setFetchErr('')
    try {
      const token = Cookies.get('jwt_token')
      const params = new URLSearchParams()
      if (q) params.set('search', q)
      params.set('sort', sort)
      const res = await fetch(`${API}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (!res.ok) {
        setFetchErr(`${json.message || 'Failed to load'} (${res.status})`)
        if (isFirst) setInfo(null)
      } else {
        setInfo(json.data || json)
        setPage(1)
      }
    } catch (err) {
      setFetchErr(err.message || 'Failed to load referrals')
      if (isFirst) setInfo(null)
    } finally {
      if (isFirst) setLoading(false)
      else setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadReferrals(query, order, true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function onSearch(e) {
    const val = e.target.value
    setQuery(val)
    loadReferrals(val, order, false)
  }

  function onSort(e) {
    const val = e.target.value
    setOrder(val)
    loadReferrals(query, val, false)
  }

  function copyText(text) {
    navigator.clipboard.writeText(text).catch(() => {})
  }

  const rows = info?.referrals || []
  const pageCount = Math.max(1, Math.ceil(rows.length / PER_PAGE))
  const visibleRows = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const firstRow = rows.length === 0 ? 0 : (page - 1) * PER_PAGE + 1
  const lastRow = Math.min(page * PER_PAGE, rows.length)

  return (
    <div className="home-page">
      <Navbar />
      <main className="content">
        <div className="page-header">
          <h1>Referral Dashboard</h1>
          <p>Track your referrals, earnings, and partner activity in one place.</p>
        </div>

        {loading && <p className="loader">Loading...</p>}
        {fetchErr && <p className="fetch-error" role="alert">{fetchErr}</p>}

        {!loading && !fetchErr && info && (
          <>
            {/* Overview */}
            <section role="region" aria-label="Overview metrics" className="card">
              <h2 className="card-heading">Overview</h2>
              <div className="stats-row">
                {(info.metrics || []).map((m, i) => (
                  <div key={m.id} className="stat-box">
                    <div className="icon-wrap">{ICONS[i % ICONS.length]}</div>
                    <p className="stat-number">{m.value}</p>
                    <p className="stat-name">{m.label}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Service Summary */}
            <section aria-label="Service summary" className="card">
              <h2 className="card-heading">Service summary</h2>
              {info.serviceSummary && (
                <div className="service-items">
                  <div className="service-item">
                    <p className="item-label">Service</p>
                    <p className="item-val item-val--highlight">{info.serviceSummary.service}</p>
                  </div>
                  <div className="service-item">
                    <p className="item-label">Your Referrals</p>
                    <p className="item-val">{info.serviceSummary.yourReferrals}</p>
                  </div>
                  <div className="service-item">
                    <p className="item-label">Active Referrals</p>
                    <p className="item-val">{info.serviceSummary.activeReferrals}</p>
                  </div>
                  <div className="service-item">
                    <p className="item-label">Total Ref. Earnings</p>
                    <p className="item-val">{info.serviceSummary.totalRefEarnings}</p>
                  </div>
                </div>
              )}
            </section>

            {/* Share Referral */}
            <section aria-label="Share referral" className="card">
              <h2 className="card-heading">Refer friends and earn more</h2>
              {info.referral && (
                <div className="referral-cols">
                  <div>
                    <p className="col-label">Your Referral Link</p>
                    <div className="input-group">
                      <input readOnly value={info.referral.link} />
                      <button onClick={() => copyText(info.referral.link)}>Copy</button>
                    </div>
                  </div>
                  <div>
                    <p className="col-label">Your Referral Code</p>
                    <div className="input-group">
                      <input readOnly value={info.referral.code} />
                      <button onClick={() => copyText(info.referral.code)}>Copy</button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* All Referrals Table */}
            <section className="card">
              <h2 className="card-heading">All referrals</h2>
              <div className="filters">
                <input
                  type="text"
                  placeholder="Name or service…"
                  value={query}
                  onChange={onSearch}
                  aria-label="Search referrals"
                  className="search-box"
                />
                <label className="sort-wrap">
                  Sort by date
                  <select value={order} onChange={onSort} className="sort-dropdown">
                    <option value="desc">Newest first</option>
                    <option value="asc">Oldest first</option>
                  </select>
                </label>
              </div>

              <div className="tbl-wrap">
                <table className="ref-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {refreshing ? (
                      <tr>
                        <td colSpan={4} className="no-results">Loading...</td>
                      </tr>
                    ) : visibleRows.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="no-results">No matching entries</td>
                      </tr>
                    ) : (
                      visibleRows.map(r => (
                        <tr
                          key={r.id}
                          className="row-item"
                          onClick={() => nav(`/referral/${r.id}`)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td>{r.name}</td>
                          <td>{r.serviceName}</td>
                          <td>{toDisplayDate(r.date)}</td>
                          <td>{toUSD(r.profit)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {rows.length > 0 && (
                <div className="pager">
                  <p className="pager-info">
                    Showing {firstRow}–{lastRow} of {rows.length} entries
                  </p>
                  <div className="pager-btns">
                    <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                      Previous
                    </button>
                    {Array.from({ length: pageCount }, (_, i) => i + 1).map(p => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={p === page ? 'pg-num active' : 'pg-num'}
                      >
                        {p}
                      </button>
                    ))}
                    <button onClick={() => setPage(p => p + 1)} disabled={page === pageCount}>
                      Next
                    </button>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="footer-wrap">
          <p className="footer-logo">Go Business</p>
          <nav aria-label="Footer">
            <a href="#">About</a>
            <a href="#">Privacy</a>
          </nav>
          <p className="copyright">© 2024 Go Business</p>
        </div>
      </footer>
    </div>
  )
}
