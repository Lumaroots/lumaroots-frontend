/* eslint-disable react-refresh/only-export-components */
// Polyfill Buffer for browser environment (required by viem/ethers)

// Unregister all service workers to avoid cache issues (for hackathon/demo safety)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    registrations.forEach(reg => reg.unregister());
  });
}

import { Buffer } from 'buffer';
window.Buffer = Buffer;

import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import { ThemeProvider } from './context/ThemeContext'
import { ErrorBoundary } from './components/ErrorBoundary'
import { SeedlingIcon } from './components/ui/Icons'

// Lazy load pages for better initial load performance
const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const App = lazy(() => import('./App'));

// Loading fallback component - inline to avoid fast refresh warning
const LoadingFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-linear-to-br from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800">
    <div className="text-center">
      <div className="animate-bounce mb-4 flex justify-center"><SeedlingIcon size={64} /></div>
      <p className="text-gray-600 dark:text-gray-400">Loading LumaRoots...</p>
    </div>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/app" element={<App />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)
