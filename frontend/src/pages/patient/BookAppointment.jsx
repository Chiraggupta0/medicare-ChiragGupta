import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, CheckCircle2, Clock } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { LoadingSkeleton } from '../../components/UI'

function buildNext14Days() {
  const days = []
  const now = new Date()
  for (let i = 0; i < 14; i++) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    const iso = d.toISOString().split('T')[0]
    const dow = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()]
    const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    days.push({ iso, dow, label })
  }
  return days
}

export default function BookAppointment() {
  const { doctorId } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [doctor, setDoctor] = useState(null)
  const [days] = useState(() => buildNext14Days())
  const [selectedDate, setSelectedDate] = useState('')
  const [slotsData, setSlotsData] = useState(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    api
      .get(`/doctors/${doctorId}`)
      .then((res) => {
        setDoctor(res.data)
        const off = res.data.timings?.weeklyOff || []
        const firstOpen = days.find((d) => !off.includes(d.dow)) || days[0]
        setSelectedDate(firstOpen.iso)
      })
      .catch((err) => showToast(getErrorMessage(err, 'Failed to load doctor'), 'error'))
  }, [doctorId])

  const loadSlots = async (dateStr) => {
    if (!dateStr) return
    setLoadingSlots(true)
    setSelectedSlot(null)
    setErrorMsg('')
    try {
      const res = await api.get(`/doctors/${doctorId}/slots`, { params: { date: dateStr } })
      setSlotsData(res.data)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to fetch slots'), 'error')
    } finally {
      setLoadingSlots(false)
    }
  }

  useEffect(() => {
    if (selectedDate) loadSlots(selectedDate)
  }, [selectedDate])

  const handleConfirm = async (e) => {
    e.preventDefault()
    if (!selectedSlot) {
      setErrorMsg('Please select an available time slot')
      return
    }
    if (!reason.trim()) {
      setErrorMsg('Please enter reason or symptoms for your visit')
      return
    }
    setSubmitting(true)
    setErrorMsg('')
    try {
      const res = await api.post('/appointments', {
        doctorId: Number(doctorId),
        appointmentDate: selectedDate,
        slotTime: selectedSlot.time,
        reason: reason.trim(),
      })
      setConfirmed(res.data)
      showToast('Appointment booked successfully!')
    } catch (err) {
      const msg = getErrorMessage(err, 'Booking failed')
      setErrorMsg(msg)
      showToast(msg, 'error')
      loadSlots(selectedDate) // refresh slots in case someone just booked it
    } finally {
      setSubmitting(false)
    }
  }

  if (!doctor) return <LoadingSkeleton rows={5} />

  if (confirmed) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Appointment Confirmed!</h1>
        <p className="text-sm text-slate-600">
          Your booking ID is <strong className="text-brand-700">#{confirmed.id}</strong>
        </p>
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-left space-y-1.5">
          <div>
            Doctor: <strong>{confirmed.doctorName}</strong> ({confirmed.doctorSpecialization})
          </div>
          <div>
            Date &amp; Time: <strong>{confirmed.appointmentDate}</strong> at{' '}
            <strong>{String(confirmed.slotTime).slice(0, 5)}</strong>
          </div>
          <div>
            Consultation Fee: <strong>₹{confirmed.consultationFee}</strong>
          </div>
          <div>
            Reason: <strong>{confirmed.reason}</strong>
          </div>
        </div>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => navigate('/patient/appointments')}
            className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
          >
            View My Appointments
          </button>
          <button
            onClick={() => navigate('/patient')}
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold"
          >
            Dashboard
          </button>
        </div>
      </div>
    )
  }

  const weeklyOff = doctor.timings?.weeklyOff || []

  return (
    <div className="space-y-6 max-w-5xl">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Book Appointment — {doctor.name}
        </h1>
        <p className="text-sm text-slate-500">
          {doctor.specialization} • ₹{doctor.consultationFee} • Live slots from database (no double-booking)
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Step 1: Date Picker */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-brand-700" /> 1. Select Date
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {days.map((d) => {
              const isOff = weeklyOff.includes(d.dow)
              const active = selectedDate === d.iso
              return (
                <button
                  key={d.iso}
                  type="button"
                  disabled={isOff}
                  onClick={() => setSelectedDate(d.iso)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    isOff
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                      : active
                      ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                      : 'bg-white hover:bg-emerald-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">{d.label}</div>
                  <div className={`text-[10px] ${active ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {isOff ? 'Weekly Off' : d.iso}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Step 2: Live Slots + Reason */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
          <div>
            <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-brand-700" /> 2. Available Slots — {selectedDate}
            </h2>

            {loadingSlots ? (
              <LoadingSkeleton rows={3} />
            ) : slotsData?.weeklyOff ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                {slotsData.message}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {slotsData?.slots?.map((slot) => {
                  const isSelected = selectedSlot?.time === slot.time
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                        !slot.available
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : isSelected
                          ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                          : 'bg-white hover:border-brand-600 text-brand-800 border-emerald-200'
                      }`}
                    >
                      {slot.label}{' '}
                      {slot.booked ? '• Booked' : slot.past ? '• Passed' : ''}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              3. Reason for Visit / Symptoms *
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Chest pain since 2 days, routine BP checkup..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>

          {/* Summary Bar */}
          <div className="bg-brand-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-sm">
              <div className="font-semibold">
                {doctor.name} • {selectedDate}{' '}
                {selectedSlot ? `at ${selectedSlot.label}` : '(pick a slot)'}
              </div>
              <div className="text-xs text-emerald-200/80">
                Fee: ₹{doctor.consultationFee} • Backend blocks concurrent double-booking
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting || !selectedSlot}
              className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-brand-900 font-bold text-sm disabled:opacity-50 shrink-0"
            >
              {submitting ? 'Booking...' : 'Confirm Booking →'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
