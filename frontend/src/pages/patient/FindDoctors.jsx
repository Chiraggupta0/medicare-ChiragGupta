import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Star, SlidersHorizontal, Stethoscope } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { Avatar, EmptyState, LoadingSkeleton, Pagination } from '../../components/UI'

export default function FindDoctors() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [doctors, setDoctors] = useState([])
  const [specializations, setSpecializations] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 })

  const [q, setQ] = useState('')
  const [specialization, setSpecialization] = useState('All')
  const [sortBy, setSortBy] = useState('rating')
  const [maxFee, setMaxFee] = useState('')
  const [minRating, setMinRating] = useState('')
  const [minExperience, setMinExperience] = useState('')
  const [availability, setAvailability] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    api.get('/doctors/specializations').then((res) => setSpecializations(res.data)).catch(() => {})
  }, [])

  const fetchDoctors = async (pageNum = 0) => {
    setLoading(true)
    try {
      const params = { page: pageNum, size: 6, sortBy }
      if (q.trim()) params.q = q.trim()
      if (specialization !== 'All') params.specialization = specialization
      if (maxFee) params.maxFee = maxFee
      if (minRating) params.minRating = minRating
      if (minExperience) params.minExperience = minExperience
      if (availability) params.availability = availability

      const res = await api.get('/doctors', { params })
      setDoctors(res.data.content)
      setPageInfo({
        page: res.data.page,
        totalPages: res.data.totalPages,
        totalElements: res.data.totalElements,
      })
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to search doctors'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctors(0)
  }, [specialization, sortBy, availability])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchDoctors(0)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find Doctors</h1>
        <p className="text-sm text-slate-500">
          Search by doctor name, specialization, or symptom (e.g. &ldquo;fever&rdquo;, &ldquo;chest pain&rdquo;, &ldquo;skin&rdquo;)
        </p>
      </div>

      {/* Search + Filter Bar */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, specialization or symptom..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-brand-500 outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
        >
          Search
        </button>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 inline-flex items-center justify-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </button>
      </form>

      {/* Expandable Filters */}
      {showFilters && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="rating">Highest Rating</option>
              <option value="fee_asc">Fee: Low to High</option>
              <option value="fee_desc">Fee: High to Low</option>
              <option value="experience">Most Experienced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Availability</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">Anytime</option>
              <option value="today">Available Today</option>
              <option value="tomorrow">Today or Tomorrow</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Max Fee (₹)</label>
            <input
              type="number"
              min="0"
              value={maxFee}
              onChange={(e) => setMaxFee(e.target.value)}
              placeholder="e.g. 800"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Min Experience (yrs)</label>
            <input
              type="number"
              min="0"
              value={minExperience}
              onChange={(e) => setMinExperience(e.target.value)}
              placeholder="e.g. 5"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Min Rating</label>
            <div className="flex gap-2">
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Any</option>
                <option value="4.5">4.5+</option>
                <option value="4.8">4.8+</option>
              </select>
              <button
                type="button"
                onClick={() => fetchDoctors(0)}
                className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Specialization Chips */}
      <div className="flex flex-wrap gap-2">
        {['All', ...specializations].map((spec) => (
          <button
            key={spec}
            onClick={() => setSpecialization(spec)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              specialization === spec
                ? 'bg-brand-700 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {spec}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors found"
          description="Try clearing your search filter or choosing a different specialization."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <Avatar name={doc.name} size="lg" />
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900 truncate">{doc.name}</h3>
                      <div className="text-sm font-medium text-brand-700">{doc.specialization}</div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <span>{doc.experienceYears} yrs exp</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {Number(doc.rating).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                    <div>
                      Consultation: <strong className="text-slate-900">₹{doc.consultationFee}</strong>
                    </div>
                    <div>
                      Next slot:{' '}
                      <span className="font-semibold text-emerald-700">{doc.nextAvailableSlot}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => navigate(`/patient/book/${doc.id}`)}
                    className="py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold"
                  >
                    Book Now
                  </button>
                  <button
                    onClick={() => navigate(`/patient/doctors/${doc.id}`)}
                    className="py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={pageInfo.page}
            totalPages={pageInfo.totalPages}
            totalElements={pageInfo.totalElements}
            onPageChange={(p) => fetchDoctors(p)}
          />
        </>
      )}
    </div>
  )
}
