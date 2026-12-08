import { useEffect, useState } from 'react'
import { Calendar, FileText, Search } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination, StatusBadge } from '../../components/UI'
import PrescriptionEditorModal from '../../components/PrescriptionEditorModal'

export default function DoctorAppointments() {
  const { showToast } = useToast()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })
  const [rxAppt, setRxAppt] = useState(null)

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const params = { page: pageNum, size: 10 }
      if (q.trim()) params.q = q.trim()
      if (status) params.status = status
      const res = await api.get('/appointments', { params })
      setAppointments(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load appointments'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [status])

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status: newStatus })
      showToast(`Status updated to ${newStatus}`)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Patient Appointments</h1>
          <p className="text-sm text-slate-500">Scoped strictly to your own consultations</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="NO_SHOW">No-show</option>
            <option value="CANCELLED">Cancelled</option>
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
                placeholder="Search patient or reason..."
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
      ) : appointments.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments found" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Date &amp; Slot</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{a.appointmentDate}</div>
                      <div className="text-xs text-slate-500">{String(a.slotTime).slice(0, 5)}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{a.patientName}</div>
                      <div className="text-xs text-slate-400">
                        {a.patientAge || '—'} yrs • {a.patientBloodGroup || '—'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">{a.reason}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      {a.status === 'CONFIRMED' && (
                        <button
                          onClick={() => updateStatus(a.id, 'COMPLETED')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                        >
                          Complete
                        </button>
                      )}
                      {a.status !== 'CANCELLED' && (
                        <button
                          onClick={() => setRxAppt(a)}
                          className="px-2.5 py-1 rounded-lg bg-brand-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3" /> {a.hasPrescription ? 'Edit Rx' : 'Write Rx'}
                        </button>
                      )}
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

      <PrescriptionEditorModal
        appointment={rxAppt}
        open={!!rxAppt}
        onClose={() => setRxAppt(null)}
        onSaved={() => load(pageInfo.page)}
      />
    </div>
  )
}
