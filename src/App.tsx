// by lozanovvv_
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { ToastHost } from './components/ui'
import { useApplyTheme } from './lib/prefs'
import LawCodePage from './pages/LawCodePage'
import LawsManagePage from './pages/LawsManagePage'
import LawsPage from './pages/LawsPage'
import MemoPage from './pages/MemoPage'
import ProfilePage from './pages/ProfilePage'
import FormFillPage from './pages/projects/FormFillPage'
import ProjectLayout from './pages/projects/ProjectLayout'
import ProjectsPage from './pages/projects/ProjectsPage'
// by lozanovvv_
import { CasesPage, DocEditorPage, FormsPage, MembersPage, ProjectBoardPage, ProjectHomePage, ProjectSettingsPage } from './pages/projects/pages'

export default function App() {
  useApplyTheme()
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/laws" replace />} />
          <Route path="laws" element={<LawsPage />} />
          <Route path="laws/manage" element={<LawsManagePage />} />
          <Route path="laws/:codeId" element={<LawCodePage />} />
          <Route path="memo" element={<MemoPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        {/* by lozanovvv_ */}
        <Route path="p/:projectId" element={<ProjectLayout />}>
          <Route index element={<ProjectHomePage />} />
          <Route path="board" element={<ProjectBoardPage />} />
          <Route path="doc/:docId" element={<DocEditorPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="cases" element={<CasesPage />} />
          <Route path="forms" element={<FormsPage />} />
          <Route path="settings" element={<ProjectSettingsPage />} />
        </Route>
        <Route path="form/:payload" element={<FormFillPage />} />
        <Route path="*" element={<Navigate to="/laws" replace />} />
      </Routes>
      <ToastHost />
    </HashRouter>
  )
}
