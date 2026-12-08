import { useEffect, useState } from 'react'
import { FlaskConical, Search } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Modal, Pagination, StatusBadge } from '../../components/UI'

export default function LabBookingsManage() {
  const { showToast } = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const [editing, setEditing] = useState(null)
  const [newStatus, setNewStatus] = useState('SAMPLE_COLLECTED')
  const [reportSummary, setReportSummary] = useState('')

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const params = { page: pageNum, size: 10 }
      if (q.trim()) params.q = q.trim()
      if (status) params.status = status
      const res = await api.get('/lab-bookings', { params })
      setBookings(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load lab bookings'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [status])

  const openModal = (b) => {
    setEditing(b)
    setNewStatus(b.status)
    setReportSummary(b.reportSummary || '')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await api.patch(`/lab-bookings/${editing.id}`, {
        status: newStatus,
        reportSummary: reportSummary.trim() || null,
      })
      showToast('Lab booking updated!')
      setEditing(null)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Lab Bookings &amp; Reports</h1>
          <p className="text-sm text-slate-500">Update test status (Booked → Sample Collected → Report Ready)</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="">All Statuses</option>
            <option value="BOOKED">Booked</option>
            <option value="SAMPLE_COLLECTED">Sample Collected</option>
            <option value="REPORT_READY">Report Ready</option>
          </select>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              load(0)
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search patient or test..."
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
              Search
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : bookings.length === 0 ? (
        <EmptyState icon={FlaskConical} title="No lab bookings found" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Lab Test</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-medium">{b.bookingDate}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{b.patientName}</td>
                    <td className="py-3 px-4">
                      <div>{b.labTestName}</div>
                      <div className="text-xs text-slate-400">₹{b.price}</div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => openModal(b)}
                        className="px-3 py-1.5 rounded-xl bg-brand-700 text-white text-xs font-semibold"
                      >
                        Update / Upload Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4">
            <Pagination
              page={pageInfo.page}
              totalPages={pageInfo.totalPages}
              totalElements={pageInfo.totalElements}
              onPageChange={(p) => load(p)}
            />
          </div>
        </div>
      )}

      <Modal open={!!editing} title={`Update Lab Booking #${editing?.id}`} onClose={() => setEditing(null)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="BOOKED">Booked</option>
              <option value="SAMPLE_COLLECTED">Sample Collected</option>
              <option value="REPORT_READY">Report Ready</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Report Findings / Summary</label>
            <textarea
              rows={3}
              value={reportSummary}
              onChange={(e) => setReportSummary(e.target.value)}
              placeholder="Enter test values and remarks..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border text-sm">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
