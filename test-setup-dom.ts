import { GlobalRegistrator } from '@happy-dom/global-registrator';

// Register happy-dom globally for browser environment simulation.
// This runs as the first preload entry (see bunfig.toml) so that
// @testing-library/dom binds `screen` to a real document.
GlobalRegistrator.register();
