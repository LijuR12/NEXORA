import { BrowserRouter } from 'react-router-dom'
import { AppProvider } from './context/AppProvider'
import { DataProvider } from './context/DataProvider'
import { ToastProvider } from './context/ToastProvider'
import { AppRoutes } from './routes/AppRoutes'

/**
 * Root NEXORA component wrapping global Toast, Auth/UI, Data (localStorage), and Router providers.
 */
function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <DataProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </DataProvider>
      </AppProvider>
    </ToastProvider>
  )
}

export default App
