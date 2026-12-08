import { useEffect, useState } from 'react'
import { Search, Users } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Pagination } from '../../components/UI'

export default function ManagePatients() {
  const { showToast } = useToast()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/admin/patients', { params: { q: q.trim(), page: pageNum, size: 10 } })
      setPatients(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load patients'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [])

  const toggleStatus = async (p) => {
    try {
      await api.patch(`/admin/patients/${p.id}/status`, { isActive: !p.isActive })
      showToast(`${p.name} ${!p.isActive ? 'activated' : 'deactivated'}`)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update status'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Patients</h1>
        <p className="text-sm text-slate-500">
          View patient profiles and activate/deactivate accounts (preserves appointment history)
        </p>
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
            placeholder="Search patient name, email, phone..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
          Search
        </button>
      </form>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : patients.length === 0 ? (
        <EmptyState icon={Users} title="No patients found" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Demographics</th>
                  <th className="py-3 px-4">Allergies</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="text-xs text-slate-400">{p.email}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{p.phone || '—'}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {p.age || '—'} yrs • {p.gender || '—'} • {p.bloodGroup || '—'}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">{p.allergies || 'None'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => toggleStatus(p)}
                        className="px-3 py-1 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
                      >
                        {p.isActive ? 'Deactivate' : 'Activate'}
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
              onPageChange={(pg) => load(pg)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
