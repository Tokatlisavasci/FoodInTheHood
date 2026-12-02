// React Native 0.78+ removed InteractionManager from core. Some dependencies
// (e.g. @react-navigation/stack) still reference it, which crashes in dev with
// "InteractionManager has been removed from react-native core." Provide a no-op
// shim so those code paths keep working.
const RN = require('react-native');

const shim = {
  createInteractionHandle: () => 0,
  clearInteractionHandle: () => {},
  runAfterInteractions: (task) => {
    if (typeof task === 'function') {
      task();
    }
    return { then: (cb) => { if (typeof cb === 'function') cb(); return { done() {} }; }, done() {} };
  },
  addEventListener: () => ({ remove() {} }),
};

try {
  Object.defineProperty(RN, 'InteractionManager', {
    configurable: true,
    writable: true,
    value: shim,
  });
} catch (e) {
  try {
    RN.InteractionManager = shim;
  } catch (err) {
    // ignore
  }
}

export default shim;