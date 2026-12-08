import { useEffect, useState } from 'react'
import { Calendar, Search } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination, StatusBadge } from '../../components/UI'

export default function ManageAppointments() {
  const { showToast } = useToast()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const params = { page: pageNum, size: 12 }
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
      showToast(`Appointment #${id} marked ${newStatus}`)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Hospital Appointments</h1>
          <p className="text-sm text-slate-500">View, search, and manage every consultation across departments</p>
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
            <option value="CANCELLED">Cancelled</option>
            <option value="NO_SHOW">No-show</option>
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
                placeholder="Search patient, doctor, dept..."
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
        <LoadingSkeleton rows={5} />
      ) : appointments.length === 0 ? (
        <EmptyState icon={Calendar} title="No appointments found" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">#{a.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{a.appointmentDate}</div>
                      <div className="text-xs text-slate-500">{String(a.slotTime).slice(0, 5)}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{a.patientName}</td>
                    <td className="py-3 px-4">
                      <div>{a.doctorName}</div>
                      <div className="text-xs text-slate-400">{a.doctorSpecialization}</div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      {a.status === 'CONFIRMED' && (
                        <>
                          <button
                            onClick={() => updateStatus(a.id, 'COMPLETED')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => updateStatus(a.id, 'CANCELLED')}
                            className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </>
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
    </div>
  )
}
