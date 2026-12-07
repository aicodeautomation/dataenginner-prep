import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SiteHeader } from './components/SiteHeader'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'
import { LessonsIndex } from './pages/LessonsIndex'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <SiteHeader />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lessons" element={<LessonsIndex />} />
          <Route path="/lessons/:id" element={<LessonPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
