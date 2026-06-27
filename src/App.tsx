import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layout/MainLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import ProductionBatch from './pages/modules/ProductionBatch'
import QualityInspection from './pages/modules/QualityInspection'
import Warehouse from './pages/modules/Warehouse'
import Permission from './pages/modules/Permission'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/production" element={<ProductionBatch />} />
        <Route path="/quality" element={<QualityInspection />} />
        <Route path="/warehouse" element={<Warehouse />} />
        <Route path="/permission" element={<Permission />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
