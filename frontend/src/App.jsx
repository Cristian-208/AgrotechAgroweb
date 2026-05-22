import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard'
import FarmerMode from './pages/FarmerMode'
import ResearcherMode from './pages/ResearcherMode'
import RawDataTable from './pages/RawDataTable'

import { useRole } from './context/RoleContext'
import LandingPage from './pages/LandingPage/LandingPage'

export default function App() {
  const { role } = useRole()

  if (!role) {
    return <LandingPage />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          {role === 'agricultor' && (
            <Route path="agricultor" element={<FarmerMode />} />
          )}
          {role === 'profesional' && (
            <>
              <Route path="investigador" element={<ResearcherMode />} />
              <Route path="datos" element={<RawDataTable />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
