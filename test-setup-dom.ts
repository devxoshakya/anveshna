import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { MotionGlobalConfig } from 'framer-motion';

// Register happy-dom globally for browser environment simulation.
// This runs as the first preload entry (see bunfig.toml) so that
// @testing-library/dom binds `screen` to a real document.
GlobalRegistrator.register();

const happyDOM = (window as any).happyDOM;
happyDOM.setURL('http://localhost/');
happyDOM.settings.navigation.disableMainFrameNavigation = true;
happyDOM.settings.navigation.disableChildFrameNavigation = true;
MotionGlobalConfig.skipAnimations = true;
