import { Navigate } from 'react-router-dom'
import { resumePath } from '../components/nav/tracks'
import { getProgress } from '../progress/progress'

/** The front door is the course itself: pick up the last lesson, or start the first one. */
export function Start() {
  return <Navigate to={resumePath(getProgress().last)} replace />
}
