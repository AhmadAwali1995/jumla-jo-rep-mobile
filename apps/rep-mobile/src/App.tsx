import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LocaleProvider } from './i18n/LocaleContext'
import { MobileShell } from './layout/MobileShell'
import { AcceptHandoverPage } from './pages/AcceptHandoverPage'
import { ConsignmentsPage } from './pages/ConsignmentsPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { VisitDetailPage } from './pages/VisitDetailPage'
import { VisitsPage } from './pages/VisitsPage'
import { RepDemoProvider } from './state/RepDemoContext'

export default function App() {
  return (
    <LocaleProvider>
      <RepDemoProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<MobileShell />}>
              <Route index element={<HomePage />} />
              <Route path="consignments" element={<ConsignmentsPage />} />
              <Route path="consignments/:id" element={<AcceptHandoverPage />} />
              <Route path="visits" element={<VisitsPage />} />
              <Route path="visits/:id" element={<VisitDetailPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </RepDemoProvider>
    </LocaleProvider>
  )
}
