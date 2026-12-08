import { useEffect, useState } from 'react'
import { Edit3, Pill, Plus, Search, Trash2 } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { EmptyState, LoadingSkeleton, Modal, Pagination } from '../../components/UI'

const EMPTY_MED = {
  name: '',
  category: 'Analgesic',
  description: '',
  price: '',
  stock: '',
  expiryDate: '',
  isActive: true,
}

export default function MedicineStock() {
  const { showToast } = useToast()

  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_MED)
  const [saving, setSaving] = useState(false)

  const load = async (pageNum = 0) => {
    setLoading(true)
    try {
      const res = await api.get('/medicines', {
        params: {
          q: q.trim(),
          lowStockOnly,
          includeInactive: true,
          page: pageNum,
          size: 10,
        },
      })
      setMedicines(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load medicines'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(0)
  }, [lowStockOnly])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_MED)
    setModalOpen(true)
  }

  const openEdit = (m) => {
    setEditing(m)
    setForm({
      name: m.name,
      category: m.category,
      description: m.description || '',
      price: String(m.price),
      stock: String(m.stock),
      expiryDate: m.expiryDate,
      isActive: m.isActive,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (Number(form.price) < 0 || Number(form.stock) < 0) {
      showToast('Price and stock must be >= 0', 'error')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      }
      if (editing) {
        await api.put(`/medicines/${editing.id}`, payload)
        showToast('Medicine updated')
      } else {
        await api.post('/medicines', payload)
        showToast('Medicine added')
      }
      setModalOpen(false)
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save medicine'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this medicine?')) return
    try {
      await api.delete(`/medicines/${id}`)
      showToast('Medicine deactivated')
      load(pageInfo.page)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to deactivate'), 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Medicine Master &amp; Stock</h1>
          <p className="text-sm text-slate-500">Add, edit stock, and monitor low-stock (&lt;10) or expired batches</p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Medicine
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            load(0)
          }}
          className="flex gap-2 flex-1 max-w-md"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search medicine or category..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold">
            Search
          </button>
        </form>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => setLowStockOnly(e.target.checked)}
            className="rounded border-slate-300 text-brand-700"
          />
          Show Low-Stock / Out-of-Stock Only (&lt; 10)
        </label>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : medicines.length === 0 ? (
        <EmptyState icon={Pill} title="No medicines found" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Medicine</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Expiry</th>
                  <th className="py-3 px-4">Alerts</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medicines.map((m) => (
                  <tr key={m.id} className={!m.isActive ? 'opacity-50 bg-slate-50' : ''}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{m.name}</td>
                    <td className="py-3 px-4 text-slate-600">{m.category}</td>
                    <td className="py-3 px-4">₹{m.price}</td>
                    <td className="py-3 px-4 font-semibold">{m.stock}</td>
                    <td className="py-3 px-4 text-slate-600">{m.expiryDate}</td>
                    <td className="py-3 px-4 space-x-1">
                      {m.expired && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold">
                          Expired
                        </span>
                      )}
                      {m.outOfStock ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                          Out of stock
                        </span>
                      ) : m.lowStock ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                          Low stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          Healthy
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEdit(m)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 inline-flex"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {m.isActive && (
                        <button
                          onClick={() => handleDeactivate(m.id)}
                          className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 inline-flex"
                          title="Deactivate"
                        >
                          <Trash2 className="w-4 h-4" />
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

      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : 'Add New Medicine'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stock *</label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Date *</label>
              <input
                type="date"
                required
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Active in catalog
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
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
              {saving ? 'Saving...' : 'Save Medicine'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
