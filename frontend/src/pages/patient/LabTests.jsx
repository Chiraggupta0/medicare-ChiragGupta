import { useEffect, useState } from 'react'
import { FlaskConical, FileDown, Printer, Search } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Modal, Pagination, StatusBadge } from '../../components/UI'

const STEPS = ['BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY']

export default function LabTests() {
  const { showToast } = useToast()

  const [tests, setTests] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [bookModal, setBookModal] = useState(null)
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0])
  const [reportModal, setReportModal] = useState(null)
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const loadAll = async (pageNum = 0) => {
    setLoading(true)
    try {
      const [testsRes, bookingsRes] = await Promise.all([
        api.get('/lab-tests', { params: { q: q.trim(), size: 20 } }),
        api.get('/lab-bookings', { params: { page: pageNum, size: 10 } }),
      ])
      setTests(testsRes.data.content)
      setBookings(bookingsRes.data.content)
      setPageInfo({
        page: bookingsRes.data.page,
        totalPages: bookingsRes.data.totalPages,
        totalElements: bookingsRes.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load lab tests'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll(0)
  }, [])

  const handleBook = async (e) => {
    e.preventDefault()
    try {
      await api.post('/lab-bookings', {
        labTestId: bookModal.id,
        bookingDate,
      })
      showToast(`Booked ${bookModal.name}!`)
      setBookModal(null)
      loadAll(0)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to book lab test'), 'error')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Diagnostics &amp; Lab Tests</h1>
          <p className="text-sm text-slate-500">Book diagnostic tests, track sample status, and download lab reports</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            loadAll(0)
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search tests (CBC, Lipid...)"
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
            Search
          </button>
        </form>
      </div>

      {/* Catalog */}
      <div className="no-print">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Available Lab Tests</h2>
        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tests.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900">{t.name}</h3>
                    <span className="font-bold text-brand-700">₹{t.price}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">{t.description}</p>
                  <div className="text-xs text-slate-400 mt-3">
                    Report turnaround: <strong>{t.turnaroundHours} hours</strong>
                  </div>
                </div>
                <button
                  onClick={() => setBookModal(t)}
                  className="mt-4 w-full py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold"
                >
                  Book Test
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bookings Tracker */}
      <div className="space-y-3 no-print">
        <h2 className="text-base font-semibold text-slate-900">My Lab Bookings</h2>
        {bookings.length === 0 ? (
          <EmptyState icon={FlaskConical} title="No lab bookings yet" description="Book a lab test above to track its progress." />
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => {
              const stepIdx = STEPS.indexOf(b.status)
              return (
                <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900">{b.labTestName}</div>
                      <div className="text-xs text-slate-500">
                        Booked for {b.bookingDate} • ₹{b.price}
                        {b.doctorName ? ` • Ordered by ${b.doctorName}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={b.status} />
                      {b.status === 'REPORT_READY' && (
                        <button
                          onClick={() => setReportModal(b)}
                          className="px-3.5 py-1.5 rounded-xl bg-brand-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <FileDown className="w-3.5 h-3.5" /> Download Report
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 3-Step Status Bar */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {[
                      { key: 'BOOKED', label: '1. Booked' },
                      { key: 'SAMPLE_COLLECTED', label: '2. Sample Collected' },
                      { key: 'REPORT_READY', label: '3. Report Ready' },
                    ].map((s, idx) => (
                      <div
                        key={s.key}
                        className={`p-2 rounded-xl text-center text-xs font-semibold border ${
                          idx <= stepIdx
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        {s.label}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
            <Pagination
              page={pageInfo.page}
              totalPages={pageInfo.totalPages}
              totalElements={pageInfo.totalElements}
              onPageChange={(p) => loadAll(p)}
            />
          </div>
        )}
      </div>

      {/* Book Modal */}
      <Modal open={!!bookModal} title={`Book ${bookModal?.name}`} onClose={() => setBookModal(null)}>
        <form onSubmit={handleBook} className="space-y-4">
          <div className="text-sm text-slate-600">
            Test Fee: <strong>₹{bookModal?.price}</strong> • Turnaround: <strong>{bookModal?.turnaroundHours} hrs</strong>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sample Collection Date *</label>
            <input
              type="date"
              required
              min={new Date().toISOString().split('T')[0]}
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setBookModal(null)} className="px-4 py-2 rounded-xl border text-sm">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Report Modal */}
      <Modal
        open={!!reportModal}
        title={`Diagnostic Report — ${reportModal?.labTestName}`}
        onClose={() => setReportModal(null)}
      >
        {reportModal && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm space-y-1">
              <div>Patient: <strong>{reportModal.patientName}</strong></div>
              <div>Test: <strong>{reportModal.labTestName}</strong></div>
              <div>Date: <strong>{reportModal.bookingDate}</strong></div>
              <div>Report Ref: <span className="font-mono">#LAB-{reportModal.id}</span></div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950">
              <div className="font-semibold mb-1">Findings / Lab Summary</div>
              <p>{reportModal.reportSummary || 'All tested parameters are within normal reference intervals.'}</p>
            </div>
            <div className="flex justify-end gap-2 no-print">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
