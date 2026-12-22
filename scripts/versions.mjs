// Add verified releases here, newest first. Keep existing paths stable.
export const versions = [
  { version: 'v0.14.0', examples: 'examples/v0.14.0', sdkPath: '/sdk/v0.14.0', extraExamples: ['impact-lab', 'initialization'], guides: [['architecture', 'Native architecture'], ['animation-mixing', 'Animation mixing & layers'], ['ik', 'Foot placement & IK'], ['animation-motion', 'Root motion & cues'], ['impacts', 'Physics & impact lab'], ['scene-transitions', 'Scene transitions'], ['citadel', 'Citadel walkthrough'], ['project-validation', 'Project validation'], ['save-compatibility', 'Saves & initialization']] },
  { version: 'v0.13.0', examples: 'examples/v0.13.0', sdkPath: '/sdk/v0.13.0', guides: [['architecture', 'Native architecture'], ['scene-transitions', 'Scene transitions'], ['citadel', 'Citadel walkthrough'], ['project-validation', 'Project validation'], ['save-compatibility', 'Save compatibility']] },
  { version: 'v0.12.0', examples: 'examples', sdkPath: '/sdk', guides: [] }
];
export const latest = versions[0].version;
export const exampleNames = ['first-2d', 'first-3d', 'systems'];
