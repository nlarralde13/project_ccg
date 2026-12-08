import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CampaignFlow } from './CampaignFlow'
import './style.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CampaignFlow />
  </StrictMode>,
)
