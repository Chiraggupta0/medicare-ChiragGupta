import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, GraduationCap, Star } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { Avatar, LoadingSkeleton } from '../../components/UI'

export default function DoctorProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api
      .get(`/doctors/${id}`)
      .then((res) => setDoctor(res.data))
      .catch((err) => showToast(getErrorMessage(err, 'Doctor not found'), 'error'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSkeleton rows={5} />
  if (!doctor) return null

  return (
    <div className="space-y-6 max-w-4xl">
      <button
        onClick={() => navigate('/patient/doctors')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Doctors
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <Avatar name={doctor.name} size="lg" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{doctor.name}</h1>
            <p className="text-brand-700 font-semibold">{doctor.specialization}</p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="w-4 h-4" /> {doctor.qualifications}
              </span>
              <span>•</span>
              <span>{doctor.experienceYears} years experience</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {Number(doctor.rating).toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <div className="text-xs text-slate-500">Consultation Fee</div>
          <div className="text-2xl font-bold text-slate-900">₹{doctor.consultationFee}</div>
          <button
            onClick={() => navigate(`/patient/book/${doctor.id}`)}
            className="mt-3 px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
          >
            Book Appointment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-semibold text-slate-900">About Doctor</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {doctor.bio || 'Experienced specialist dedicated to compassionate patient care.'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-semibold text-slate-900">Clinic Timings</h2>
          <div className="text-sm text-slate-600 space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-700" />
              <span>Working Days: {doctor.timings?.workingDays?.join(', ')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-700" />
              <span>
                Hours: {doctor.timings?.startTime} – {doctor.timings?.endTime} ({doctor.timings?.slotMinutes} min slots)
              </span>
            </div>
            <div className="text-xs text-red-600 font-medium">
              Weekly Off: {doctor.timings?.weeklyOff?.join(', ') || 'None'}
            </div>
            <div className="text-xs text-emerald-700 font-semibold pt-1">
              Next available: {doctor.nextAvailableSlot}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-900 mb-4">
          Patient Reviews ({doctor.reviews?.length || 0})
        </h2>
        {doctor.reviews?.length ? (
          <div className="space-y-4">
            {doctor.reviews.map((r) => (
              <div key={r.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-800">{r.patientName}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {r.rating}/5
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1.5">{r.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No reviews yet.</p>
        )}
      </div>
    </div>
  )
}
