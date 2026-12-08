import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FileText, Printer, Search, ShoppingCart } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination } from '../../components/UI'

export default function MyPrescriptions() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { addItem, clearCart } = useCart()
  const { showToast } = useToast()

  const [prescriptions, setPrescriptions] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/prescriptions', { params: { q: q.trim(), page: pageNum, size: 10 } })
      const list = res.data.content
      setPrescriptions(list)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
      const targetId = Number(searchParams.get('rx'))
      if (targetId) {
        const found = list.find((r) => r.id === targetId)
        if (found) setSelected(found)
      } else if (list.length > 0 && !selected) {
        setSelected(list[0])
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load prescriptions'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [])

  const handleOrderMedicines = (rx) => {
    clearCart()
    let added = 0
    let skipped = []
    rx.items.forEach((item) => {
      const expired = new Date(item.expiryDate) < new Date(new Date().toISOString().split('T')[0])
      if (item.availableStock <= 0 || expired) {
        skipped.push(item.medicineName)
      } else {
        const qty = Math.min(item.quantity, item.availableStock)
        addItem(
          {
            id: item.medicineId,
            name: item.medicineName,
            price: item.unitPrice,
            stock: item.availableStock,
            expired,
          },
          qty,
          rx.id
        )
        added++
      }
    })
    if (added > 0) {
      showToast(
        skipped.length
          ? `Added ${added} medicine(s) to cart. Skipped unavailable: ${skipped.join(', ')}`
          : `Added ${added} prescribed medicine(s) to your pharmacy cart`
      )
      navigate('/patient/pharmacy?tab=cart')
    } else {
      showToast('None of the prescribed medicines are currently in stock', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Prescriptions</h1>
          <p className="text-sm text-slate-500">View digital Rx, print PDF, or order medicines directly</p>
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
              placeholder="Search doctor or notes..."
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No prescriptions yet"
          description="Prescriptions written by your doctor after visits will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left List */}
          <div className="lg:col-span-4 space-y-3 no-print">
            {prescriptions.map((rx) => (
              <button
                key={rx.id}
                onClick={() => setSelected(rx)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  selected?.id === rx.id
                    ? 'bg-emerald-50/70 border-brand-700 shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-brand-700 font-semibold">#RX-{rx.id}</span>
                  <span className="text-xs text-slate-400">{rx.appointmentDate}</span>
                </div>
                <div className="font-bold text-slate-900 mt-1">{rx.doctorName}</div>
                <div className="text-xs text-slate-500">{rx.doctorSpecialization}</div>
                <div className="text-xs text-slate-600 mt-2">{rx.items.length} medicine(s)</div>
              </button>
            ))}
            <Pagination
              page={pageInfo.page}
              totalPages={pageInfo.totalPages}
              totalElements={pageInfo.totalElements}
              onPageChange={(p) => load(p)}
            />
          </div>

          {/* Right Printable Rx Card */}
          <div className="lg:col-span-8">
            {selected && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                      + MediCare Digital Prescription
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mt-1">
                      Rx — {selected.doctorName}
                    </h2>
                    <div className="text-xs text-slate-500">
                      {selected.doctorQualifications} ({selected.doctorSpecialization})
                    </div>
                    <div className="text-xs text-slate-600 mt-2">
                      Patient: <strong>{selected.patientName}</strong> ({selected.patientAge || '—'} yrs,{' '}
                      {selected.patientGender || '—'}) • Date: <strong>{selected.appointmentDate}</strong> •{' '}
                      <span className="font-mono">#RX-{selected.id}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 no-print">
                    <button
                      onClick={() => window.print()}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                    >
                      <Printer className="w-4 h-4" /> Print / PDF
                    </button>
                    <button
                      onClick={() => handleOrderMedicines(selected)}
                      className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <ShoppingCart className="w-4 h-4" /> Order Medicines
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Medicine</th>
                        <th className="py-2.5 px-3">Dose</th>
                        <th className="py-2.5 px-3">Frequency</th>
                        <th className="py-2.5 px-3">Duration</th>
                        <th className="py-2.5 px-3 text-right">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selected.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 px-3 font-semibold text-slate-900">
                            {item.medicineName}
                            <div className="text-[11px] font-normal text-slate-400">
                              ₹{item.unitPrice} • Stock: {item.availableStock}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-700">{item.dose}</td>
                          <td className="py-3 px-3 text-slate-700">{item.frequency}</td>
                          <td className="py-3 px-3 text-slate-700">{item.duration}</td>
                          <td className="py-3 px-3 text-right font-semibold">{item.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-sm text-emerald-950">
                  <span className="font-semibold">Clinical Advice:</span>{' '}
                  {selected.notes || 'Follow dosage as prescribed.'}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Digitally signed by {selected.doctorName}</span>
                  <span>MediCare Hospital &amp; Pharmacy</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
