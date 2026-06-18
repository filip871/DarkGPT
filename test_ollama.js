const { spawn } = require('child_process');

const model = process.argv[2] || 'mistral-nemo:latest';
const prompt = process.argv[3] || 'User: Test connectivity from Node simulation';

console.log(`Running ollama with model=${model}`);

const child = spawn('ollama', ['run', model, prompt, '--nowordwrap']);

child.stdout.on('data', (data) => {
  process.stdout.write(data.toString());
});

child.stderr.on('data', (data) => {
  process.stderr.write(data.toString());
});

child.on('close', (code) => {
  console.log(`\nollama exit code: ${code}`);
});

child.on('error', (err) => {
  console.error('Failed to start ollama:', err.message);
});
