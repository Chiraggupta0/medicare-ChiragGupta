import { useEffect, useState } from 'react'
import { FileText, Search } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination } from '../../components/UI'

export default function AllPrescriptions() {
  const { showToast } = useToast()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/prescriptions', { params: { q: q.trim(), page: pageNum, size: 10 } })
      setList(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load prescriptions'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hospital Prescriptions</h1>
          <p className="text-sm text-slate-500">Digital prescriptions linked to patient visits</p>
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
              placeholder="Search patient or doctor..."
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
      ) : list.length === 0 ? (
        <EmptyState icon={FileText} title="No prescriptions found" />
      ) : (
        <div className="space-y-3">
          {list.map((rx) => (
            <div key={rx.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-brand-700 font-semibold">#RX-{rx.id}</span>
                  <div className="font-bold text-slate-900">
                    Patient: {rx.patientName} • Doctor: {rx.doctorName} ({rx.doctorSpecialization})
                  </div>
                </div>
                <span className="text-xs text-slate-500">{rx.appointmentDate}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {rx.items.map((i) => (
                  <span key={i.id} className="px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <strong>{i.medicineName}</strong> &times; {i.quantity} ({i.dose}, {i.frequency}, {i.duration})
                  </span>
                ))}
              </div>
              {rx.notes && <div className="text-xs text-slate-600">Advice: {rx.notes}</div>}
            </div>
          ))}
          <Pagination
            page={pageInfo.page}
            totalPages={pageInfo.totalPages}
            totalElements={pageInfo.totalElements}
            onPageChange={(p) => load(p)}
          />
        </div>
      )}
    </div>
  )
}
