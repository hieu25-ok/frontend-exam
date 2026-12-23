import './App.css'
import { useAuth } from './auth/useAuth.js'
import { Header } from './components/Header.jsx'
import { EquipmentPage } from './pages/EquipmentPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'

function App() {
  const { user } = useAuth()

  if (!user) return <LoginPage />

  return (
    <>
      <Header />
      <EquipmentPage />
    </>
  )
}

export default App
