import { render } from 'preact';
import { App } from './app';
import './styles.css';

navigator.storage?.persist?.().catch(() => {});
render(<App />, document.getElementById('app')!);
