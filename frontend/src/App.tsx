
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Results from './pages/Results'
import Login from './components/Login'

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/results" element={<Results />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  </BrowserRouter>
)

export default App
