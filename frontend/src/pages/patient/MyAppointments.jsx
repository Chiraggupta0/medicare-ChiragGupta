import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Search, Star } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Modal, Pagination, StatusBadge } from '../../components/UI'

export default function MyAppointments() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [scope, setScope] = useState('ALL')
  const [q, setQ] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  // Reschedule modal
  const [rescheduleAppt, setRescheduleAppt] = useState(null)
  const [newDate, setNewDate] = useState('')
  const [slots, setSlots] = useState([])
  const [newSlot, setNewSlot] = useState('')
  const [loadingSlots, setLoadingSlots] = useState(false)

  // Review modal
  const [reviewAppt, setReviewAppt] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/appointments', {
        params: { scope, q: q.trim(), page: pageNum, size: 8 },
      })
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
  }, [scope])

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return
    try {
      await api.put(`/appointments/${id}/cancel`)
      showToast('Appointment cancelled')
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Cannot cancel appointment'), 'error')
    }
  }

  const openReschedule = (appt) => {
    setRescheduleAppt(appt)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const iso = tomorrow.toISOString().split('T')[0]
    setNewDate(iso)
    setNewSlot('')
    fetchRescheduleSlots(appt.doctorId, iso)
  }

  const fetchRescheduleSlots = async (doctorId, dateStr) => {
    setLoadingSlots(true)
    try {
      const res = await api.get(`/doctors/${doctorId}/slots`, { params: { date: dateStr } })
      setSlots(res.data.slots || [])
    } catch (err) {
      setSlots([])
      showToast(getErrorMessage(err, 'Failed to load slots'), 'error')
    } finally {
      setLoadingSlots(false)
    }
  }

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault()
    if (!newSlot) {
      showToast('Please pick a time slot', 'error')
      return
    }
    try {
      await api.put(`/appointments/${rescheduleAppt.id}/reschedule`, {
        appointmentDate: newDate,
        slotTime: newSlot,
      })
      showToast('Appointment rescheduled successfully!')
      setRescheduleAppt(null)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to reschedule'), 'error')
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post(`/doctors/${reviewAppt.doctorId}/reviews`, {
        appointmentId: reviewAppt.id,
        rating: Number(rating),
        comment: comment.trim(),
      })
      showToast('Thank you for your review!')
      setReviewAppt(null)
      setComment('')
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to submit review'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Appointments</h1>
          <p className="text-sm text-slate-500">Manage upcoming bookings, reschedule slots, or view prescriptions</p>
        </div>
        <button
          onClick={() => navigate('/patient/doctors')}
          className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
        >
          + Book New Appointment
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex gap-2">
          {['ALL', 'UPCOMING', 'PAST'].map((tab) => (
            <button
              key={tab}
              onClick={() => setScope(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                scope === tab
                  ? 'bg-brand-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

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
              placeholder="Search doctor or reason..."
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">
            Filter
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No appointments found"
          description="You don't have appointments matching this filter."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Date &amp; Slot</th>
                  <th className="py-3.5 px-4">Doctor</th>
                  <th className="py-3.5 px-4">Reason</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500">#{a.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{a.appointmentDate}</div>
                      <div className="text-xs text-slate-500">{String(a.slotTime).slice(0, 5)}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{a.doctorName}</div>
                      <div className="text-xs text-brand-700">{a.doctorSpecialization} • ₹{a.consultationFee}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">{a.reason}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      {a.status === 'CONFIRMED' && (
                        <>
                          <button
                            onClick={() => openReschedule(a)}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            Reschedule
                          </button>
                          <button
                            onClick={() => handleCancel(a.id)}
                            className="px-2.5 py-1 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {a.hasPrescription && (
                        <button
                          onClick={() => navigate(`/patient/prescriptions?rx=${a.prescriptionId}`)}
                          className="px-2.5 py-1 rounded-lg bg-brand-700 text-white text-xs font-medium hover:bg-brand-800"
                        >
                          View Rx
                        </button>
                      )}
                      {a.status === 'COMPLETED' && !a.hasReview && (
                        <button
                          onClick={() => {
                            setReviewAppt(a)
                            setRating(5)
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Star className="w-3 h-3" /> Rate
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

      {/* Reschedule Modal */}
      <Modal
        open={!!rescheduleAppt}
        title={`Reschedule with ${rescheduleAppt?.doctorName}`}
        onClose={() => setRescheduleAppt(null)}
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Date</label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={newDate}
              onChange={(e) => {
                setNewDate(e.target.value)
                setNewSlot('')
                fetchRescheduleSlots(rescheduleAppt.doctorId, e.target.value)
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available Slots</label>
            {loadingSlots ? (
              <LoadingSkeleton rows={2} />
            ) : slots.length === 0 ? (
              <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-xl">
                No slots available on this date (weekly off or past date).
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setNewSlot(s.time)}
                    className={`py-2 px-2 rounded-xl border text-xs font-semibold ${
                      !s.available
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : newSlot === s.time
                        ? 'bg-brand-700 text-white border-brand-700'
                        : 'bg-white text-slate-700 hover:border-brand-600'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRescheduleAppt(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={!newSlot}
              className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold disabled:opacity-50"
            >
              Confirm Reschedule
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal
        open={!!reviewAppt}
        title={`Rate ${reviewAppt?.doctorName}`}
        onClose={() => setReviewAppt(null)}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Rating (1–5)</label>
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Comment</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your consultation experience..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewAppt(null)} className="px-4 py-2 rounded-xl border text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold">
              Submit Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
