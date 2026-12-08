import { useEffect, useState } from 'react'
import { Edit3, Plus, Search, Stethoscope } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Modal, Pagination } from '../../components/UI'

const DEFAULT_TIMINGS =
  '{"workingDays":["MON","TUE","WED","THU","FRI","SAT"],"weeklyOff":["SUN"],"startTime":"09:00","endTime":"17:00","slotMinutes":30}'

const EMPTY_DOC = {
  name: '',
  email: '',
  password: '',
  phone: '',
  specialization: 'Cardiologist',
  qualifications: 'MBBS, MD',
  experienceYears: 5,
  consultationFee: 600,
  bio: '',
  timings: DEFAULT_TIMINGS,
  isAvailable: true,
  isActive: true,
}

export default function ManageDoctors() {
  const { showToast } = useToast()
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_DOC)
  const [saving, setSaving] = useState(false)

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/admin/doctors', { params: { q: q.trim(), page: pageNum, size: 10 } })
      setDoctors(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load doctors'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_DOC)
    setModalOpen(true)
  }

  const openEdit = (d) => {
    setEditing(d)
    setForm({
      name: d.name,
      email: d.email,
      password: '',
      phone: d.phone || '',
      specialization: d.specialization,
      qualifications: d.qualifications,
      experienceYears: d.experienceYears,
      consultationFee: d.consultationFee,
      bio: d.bio || '',
      timings: JSON.stringify(d.timings),
      isAvailable: d.isAvailable,
      isActive: d.isActive,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/admin/doctors/${editing.id}`, {
          name: form.name,
          phone: form.phone,
          specialization: form.specialization,
          qualifications: form.qualifications,
          experienceYears: Number(form.experienceYears),
          consultationFee: Number(form.consultationFee),
          bio: form.bio,
          timings: form.timings,
          isAvailable: form.isAvailable,
          isActive: form.isActive,
        })
        showToast('Doctor updated!')
      } else {
        await api.post('/admin/doctors', {
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          specialization: form.specialization,
          qualifications: form.qualifications,
          experienceYears: Number(form.experienceYears),
          consultationFee: Number(form.consultationFee),
          bio: form.bio,
          timings: form.timings,
        })
        showToast('Doctor account created!')
      }
      setModalOpen(false)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save doctor'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const toggleAvailability = async (d) => {
    try {
      await api.put(`/admin/doctors/${d.id}`, {
        name: d.name,
        phone: d.phone,
        specialization: d.specialization,
        qualifications: d.qualifications,
        experienceYears: d.experienceYears,
        consultationFee: d.consultationFee,
        bio: d.bio,
        timings: JSON.stringify(d.timings),
        isAvailable: !d.isAvailable,
        isActive: d.isActive,
      })
      showToast(`${d.name} marked ${!d.isAvailable ? 'Available' : 'Unavailable'}`)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update status'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Doctors</h1>
          <p className="text-sm text-slate-500">Add doctors, update fees/timings, or deactivate availability</p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          load(0)
        }}
        className="flex gap-2 max-w-md"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search doctor name, email, specialization..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : doctors.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No doctors found" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">Specialization</th>
                  <th className="py-3 px-4">Exp</th>
                  <th className="py-3 px-4">Fee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-400">{d.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-brand-700 font-medium">{d.specialization}</div>
                      <div className="text-xs text-slate-400">{d.qualifications}</div>
                    </td>
                    <td className="py-3 px-4">{d.experienceYears} yrs</td>
                    <td className="py-3 px-4 font-semibold">₹{d.consultationFee}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          d.isAvailable && d.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {d.isAvailable && d.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => toggleAvailability(d)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
                      >
                        {d.isAvailable ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => openEdit(d)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 inline-flex"
                      >
                        <Edit3 className="w-4 h-4" />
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

      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : 'Create Doctor Account'}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone (10 digits) *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            {!editing && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Specialization *</label>
              <input
                required
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Qualifications *</label>
              <input
                required
                value={form.qualifications}
                onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Experience (Years) *</label>
              <input
                type="number"
                min="0"
                required
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Consultation Fee (₹) *</label>
              <input
                type="number"
                min="0"
                required
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Timings JSON</label>
            <input
              value={form.timings}
              onChange={(e) => setForm({ ...form, timings: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-brand-700 text-white text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Save Doctor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
