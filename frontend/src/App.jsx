import { BrowserRouter, Routes, Route } from 'react-router-dom'
import PeriodicTablePage from './pages/PeriodicTablePage'
import CompoundDetailPage from './pages/CompoundDetailPage'
import CompoundSearchPage from './pages/CompoundSearchPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PeriodicTablePage />} />
        <Route path="/compounds/:id" element={<CompoundDetailPage />} />
        <Route path="/search" element={<CompoundSearchPage />} />
      </Routes>
    </BrowserRouter>
  )
}

