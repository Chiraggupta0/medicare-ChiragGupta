import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { CartProvider } from './context/CartContext'
import Layout from './components/Layout'
import ProtectedRoute, { getHomePathForRole } from './components/ProtectedRoute'

import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'

import PatientDashboard from './pages/patient/PatientDashboard'
import FindDoctors from './pages/patient/FindDoctors'
import DoctorProfile from './pages/patient/DoctorProfile'
import BookAppointment from './pages/patient/BookAppointment'
import MyAppointments from './pages/patient/MyAppointments'
import MyPrescriptions from './pages/patient/MyPrescriptions'
import PatientPharmacy from './pages/patient/PatientPharmacy'
import LabTests from './pages/patient/LabTests'

import DoctorDashboard from './pages/doctor/DoctorDashboard'
import DoctorAppointments from './pages/doctor/DoctorAppointments'
import DoctorPrescriptions from './pages/doctor/DoctorPrescriptions'

import PharmacistDashboard from './pages/pharmacist/PharmacistDashboard'
import MedicineStock from './pages/pharmacist/MedicineStock'
import PharmacyOrders from './pages/pharmacist/PharmacyOrders'
import LabBookingsManage from './pages/pharmacist/LabBookingsManage'
import AllPrescriptions from './pages/pharmacist/AllPrescriptions'

import AdminDashboard from './pages/admin/AdminDashboard'
import ManageDoctors from './pages/admin/ManageDoctors'
import ManagePatients from './pages/admin/ManagePatients'
import ManageAppointments from './pages/admin/ManageAppointments'

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={getHomePathForRole(user.role)} replace />
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Shared Profile */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN']}>
                    <Layout>
                      <ProfilePage />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              {/* Patient Routes */}
              <Route
                path="/patient"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><PatientDashboard /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/doctors"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><FindDoctors /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/doctors/:id"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><DoctorProfile /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/book/:doctorId"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><BookAppointment /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/appointments"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><MyAppointments /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/prescriptions"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><MyPrescriptions /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/pharmacy"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><PatientPharmacy /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/lab-tests"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT']}>
                    <Layout><LabTests /></Layout>
                  </ProtectedRoute>
                }
              />

              {/* Doctor Routes */}
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute allowedRoles={['DOCTOR']}>
                    <Layout><DoctorDashboard /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/appointments"
                element={
                  <ProtectedRoute allowedRoles={['DOCTOR']}>
                    <Layout><DoctorAppointments /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor/prescriptions"
                element={
                  <ProtectedRoute allowedRoles={['DOCTOR']}>
                    <Layout><DoctorPrescriptions /></Layout>
                  </ProtectedRoute>
                }
              />

              {/* Pharmacist Routes */}
              <Route
                path="/pharmacist"
                element={
                  <ProtectedRoute allowedRoles={['PHARMACIST']}>
                    <Layout><PharmacistDashboard /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pharmacist/medicines"
                element={
                  <ProtectedRoute allowedRoles={['PHARMACIST']}>
                    <Layout><MedicineStock /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pharmacist/orders"
                element={
                  <ProtectedRoute allowedRoles={['PHARMACIST']}>
                    <Layout><PharmacyOrders /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pharmacist/prescriptions"
                element={
                  <ProtectedRoute allowedRoles={['PHARMACIST']}>
                    <Layout><AllPrescriptions /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pharmacist/labs"
                element={
                  <ProtectedRoute allowedRoles={['PHARMACIST']}>
                    <Layout><LabBookingsManage /></Layout>
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Layout><AdminDashboard /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/doctors"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Layout><ManageDoctors /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/patients"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Layout><ManagePatients /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/appointments"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Layout><ManageAppointments /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/prescriptions"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Layout><AllPrescriptions /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/pharmacy"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Layout>
                      <div className="space-y-10">
                        <MedicineStock />
                        <PharmacyOrders />
                      </div>
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/labs"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Layout><LabBookingsManage /></Layout>
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
