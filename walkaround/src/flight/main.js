// Entry point of the guided flight page. Order matters: the host registers itself first, then the walkaround runs.
import { host } from './setup.js';
import '../app.js';
host.attach(window.__c172);
