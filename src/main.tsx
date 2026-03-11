import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import store from '@/store'
import { Provider } from 'react-redux'
import router from '@/router/index.tsx'
import { RouterProvider } from 'react-router-dom'
import 'normalize.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
)
