// Entry point of the guided flight page. Order matters: the host registers itself first, then the airplane loads.
import { host } from './setup.js';
import { ready } from './app.js';
ready.then((c172) => host.attach(c172), () => { /* app.js has told the student; Study works without the airplane */ });
