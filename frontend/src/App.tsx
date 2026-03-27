import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import CompaniesList from './pages/Companies/CompaniesList'
import CompanyDetail from './pages/Companies/CompanyDetail'
import CompanyForm from './pages/Companies/CompanyForm'
import IndividualsList from './pages/Individuals/IndividualsList'
import IndividualForm from './components/IndividualForm'
import MeetingsList from './pages/Meetings/MeetingsList'
import MeetingForm from './pages/Meetings/MeetingForm'
import MeetingDetail from './pages/Meetings/MeetingDetail'
import UsersList from './pages/Administration/UsersList'
import UserForm from './pages/Administration/UserForm'
import AuditLogsList from './pages/Administration/AuditLogsList'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/companies" element={<CompaniesList />} />
            <Route path="/companies/new" element={<CompanyForm mode="create" />} />
            <Route path="/companies/:id" element={<CompanyDetail />} />
            <Route path="/companies/:id/edit" element={<CompanyForm mode="edit" />} />

            {/* Individuals */}
            <Route path="/individuals" element={<IndividualsList />} />
            <Route path="/individuals/new" element={<IndividualForm mode="create" />} />
            <Route path="/individuals/:id/edit" element={<IndividualForm mode="edit" />} />

            {/* Meetings */}
            <Route path="/meetings" element={<MeetingsList />} />
            <Route path="/meetings/new" element={<MeetingForm mode="create" />} />
            <Route path="/meetings/:id" element={<MeetingDetail />} />
            <Route path="/meetings/:id/edit" element={<MeetingForm mode="edit" />} />

            {/* Users / Auth */}
            <Route path="/users" element={<UsersList />} />
            <Route path="/users/new" element={<UserForm />} />
            <Route path="/audit-logs" element={<AuditLogsList />} />
          </Routes>
        </MainLayout>
      </ErrorBoundary>
    </Router>
  )
}

export default App
