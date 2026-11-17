import { mount } from 'svelte';
import './ui/fonts.css';
import './ui/tokens.css';
import App from './App.svelte';
import CaptureWindow from './features/capture/CaptureWindow.svelte';

// The same page runs in two windows: the dashboard, and the small Capture
// window that Ctrl+Alt+. opens (it is marked by src-tauri/src/capture.rs).
const view = (window as { __VIEW__?: string }).__VIEW__;

export default mount(view === 'capture' ? CaptureWindow : App, { target: document.getElementById('app')! });
