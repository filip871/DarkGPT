const { spawnSync } = require('child_process');

const model = process.argv[2] || 'mistral-nemo:latest';
const prompt = process.argv[3] || 'User: Test sync connectivity from Node';

console.log(`Running ollama (sync) with model=${model}`);

const res = spawnSync('ollama', ['run', model, prompt, '--nowordwrap'], { encoding: 'utf8', timeout: 120000 });

if (res.error) {
  console.error('Error spawning ollama:', res.error.message);
  process.exit(1);
}

if (res.stderr) {
  console.error('stderr:', res.stderr);
}

console.log('stdout:\n', res.stdout);
console.log('exit code:', res.status);
