import { mount } from 'svelte';
import './ui/fonts.css';
import './ui/tokens.css';
import './ui/controls.css';
import App from './App.svelte';
import { startTheme } from './ui/theme.svelte';
import CaptureWindow from './features/capture/CaptureWindow.svelte';
import ReportWindow from './features/capture/ReportWindow.svelte';

// The same page runs in three windows: the dashboard, the small Capture window
// (Ctrl+Alt+., src-tauri/src/capture.rs) and the Report box (Ctrl+Alt+/, report.rs).
const view = (window as { __VIEW__?: string }).__VIEW__;

// Every window follows Settings → Theme (light or the dark night look).
startTheme();

export default mount(view === 'capture' ? CaptureWindow : view === 'report' ? ReportWindow : App, { target: document.getElementById('app')! });
