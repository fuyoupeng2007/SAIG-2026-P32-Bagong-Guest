import {createRoot} from 'react-dom/client'
import './style.css'
import './shared/window.css'
import Page from './modules/m32/Page'
createRoot(document.getElementById('root')!).render(<Page desk={location.pathname.endsWith('/desk')}/>)
