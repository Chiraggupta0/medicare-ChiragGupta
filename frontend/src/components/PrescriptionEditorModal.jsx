import { useEffect, useState } from 'react'
import { Plus, Trash2, FlaskConical } from 'lucide-react'
import api, { getErrorMessage } from '../api/client'
import { useToast } from '../context/ToastContext'
import { Modal } from './UI'

export default function PrescriptionEditorModal({ appointment, open, onClose, onSaved }) {
  const { showToast } = useToast()

  const [medicines, setMedicines] = useState([])
  const [labTests, setLabTests] = useState([])
  const [medSearch, setMedSearch] = useState('')
  const [notes, setNotes] = useState('')
  const [rows, setRows] = useState([
    { medicineId: '', dose: '1 tab', frequency: 'Twice daily', duration: '5 days', quantity: 10 },
  ])
  const [selectedLabTestId, setSelectedLabTestId] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open || !appointment) return
    api.get('/medicines', { params: { size: 100 } }).then((res) => setMedicines(res.data.content)).catch(() => {})
    api.get('/lab-tests', { params: { size: 50 } }).then((res) => setLabTests(res.data.content)).catch(() => {})

    if (appointment.hasPrescription) {
      api
        .get(`/prescriptions/by-appointment/${appointment.id}`)
        .then((res) => {
          setNotes(res.data.notes || '')
          if (res.data.items?.length) {
            setRows(
              res.data.items.map((i) => ({
                medicineId: String(i.medicineId),
                dose: i.dose,
                frequency: i.frequency,
                duration: i.duration,
                quantity: i.quantity,
              }))
            )
          }
        })
        .catch(() => {})
    } else {
      setNotes('')
      setRows([{ medicineId: '', dose: '1 tab', frequency: 'Twice daily', duration: '5 days', quantity: 10 }])
    }
    setSelectedLabTestId('')
  }, [open, appointment])

  const filteredMeds = medicines.filter((m) =>
    !medSearch.trim() ? true : m.name.toLowerCase().includes(medSearch.trim().toLowerCase())
  )

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { medicineId: '', dose: '1 tab', frequency: 'Once daily', duration: '5 days', quantity: 5 },
    ])
  }

  const removeRow = (idx) => {
    setRows((prev) => prev.filter((_, i) => i !== idx))
  }

  const updateRow = (idx, field, val) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const validRows = rows.filter((r) => r.medicineId)
    if (validRows.length === 0) {
      showToast('Please select at least one medicine', 'error')
      return
    }
    setSaving(true)
    try {
      await api.post('/prescriptions', {
        appointmentId: appointment.id,
        notes: notes.trim(),
        items: validRows.map((r) => ({
          medicineId: Number(r.medicineId),
          dose: r.dose.trim(),
          frequency: r.frequency.trim(),
          duration: r.duration.trim(),
          quantity: Number(r.quantity) || 1,
        })),
      })

      if (selectedLabTestId) {
        await api.post('/lab-bookings', {
          labTestId: Number(selectedLabTestId),
          patientId: appointment.patientId,
          appointmentId: appointment.id,
        })
      }

      showToast('Prescription saved successfully!')
      onSaved?.()
      onClose()
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save prescription'), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={`Rx — ${appointment?.patientName} (${appointment?.appointmentDate})`}
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSave} className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <div>
            Visit Reason: <strong className="text-slate-900">{appointment?.reason}</strong> •{' '}
            {appointment?.patientAge || '—'} yrs, {appointment?.patientGender || '—'}
          </div>
          <input
            type="text"
            value={medSearch}
            onChange={(e) => setMedSearch(e.target.value)}
            placeholder="Filter medicine dropdown..."
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
        </div>

        <div className="space-y-3">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl border border-slate-200 bg-white items-end"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Medicine *</label>
                <select
                  required
                  value={row.medicineId}
                  onChange={(e) => updateRow(idx, 'medicineId', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="">Select medicine...</option>
                  {filteredMeds.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (Stock: {m.stock})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Dose</label>
                <input
                  required
                  value={row.dose}
                  onChange={(e) => updateRow(idx, 'dose', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Frequency</label>
                <input
                  required
                  value={row.frequency}
                  onChange={(e) => updateRow(idx, 'frequency', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Duration</label>
                <input
                  required
                  value={row.duration}
                  onChange={(e) => updateRow(idx, 'duration', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Qty</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={row.quantity}
                  onChange={(e) => updateRow(idx, 'quantity', e.target.value)}
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                    title="Remove medicine"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-brand-600 text-brand-700 text-xs font-semibold hover:bg-emerald-50"
          >
            <Plus className="w-4 h-4" /> Add Medicine
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Clinical Advice / Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Drink warm water. Review after 3 days if symptoms persist."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-sky-900 mb-1.5">
            <FlaskConical className="w-4 h-4" /> Order Lab Test (Optional)
          </label>
          <select
            value={selectedLabTestId}
            onChange={(e) => setSelectedLabTestId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-sky-200 bg-white text-sm"
          >
            <option value="">No lab test ordered</option>
            {labTests.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} (₹{t.price} • {t.turnaroundHours}h)
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Prescription'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
