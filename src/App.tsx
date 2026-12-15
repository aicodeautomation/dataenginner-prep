import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Analytics } from './analytics/Analytics'
import { SiteHeader } from './components/SiteHeader'
import { Start } from './pages/Start'
import { ExercisePage } from './pages/ExercisePage'
import { LessonPage } from './pages/LessonPage'
import { LessonsIndex } from './pages/LessonsIndex'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <SiteHeader />
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/lessons" element={<LessonsIndex />} />
          <Route path="/lessons/:id" element={<LessonPage />} />
          <Route path="/lessons/:id/exercise" element={<ExercisePage />} />
          <Route path="/lessons/:id/:step" element={<LessonPage />} />
        </Routes>
      </div>
      <Analytics />
    </BrowserRouter>
  )
}
