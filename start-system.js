const { spawn } = require('child_process');
const path = require('path');

console.log('========================================');
console.log('  AI Crop Recommendation System');
console.log('  Starting Full System...');
console.log('========================================');
console.log();

let backendProcess = null;
let frontendProcess = null;

// Function to cleanup processes on exit
function cleanup() {
    console.log('\nStopping services...');
    if (backendProcess) {
        backendProcess.kill();
        console.log('✓ ML Backend stopped');
    }
    if (frontendProcess) {
        frontendProcess.kill();
        console.log('✓ React Frontend stopped');
    }
    process.exit(0);
}

// Handle Ctrl+C
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Start ML Backend
console.log('[1/2] Starting ML Backend...');
const backendPath = path.join(__dirname, 'backend');
backendProcess = spawn('python', ['simple_ml_app.py'], {
    cwd: backendPath,
    stdio: 'pipe'
});

let backendReady = false;

backendProcess.stdout.on('data', (data) => {
    const output = data.toString().trim();
    console.log(`[ML Backend] ${output}`);
    
    // Check if backend is ready
    if (output.includes('Running on') || output.includes('Debugger PIN') || output.includes('* Running on')) {
        backendReady = true;
        startFrontend();
    }
});

backendProcess.stderr.on('data', (data) => {
    console.error(`[ML Backend Error] ${data.toString().trim()}`);
});

// Function to start frontend once backend is ready
function startFrontend() {
    if (frontendProcess) return; // Already started
    
    console.log('[2/2] Starting React Frontend...');
    frontendProcess = spawn('npm', ['run', 'dev'], {
        cwd: __dirname,
        stdio: 'pipe'
    });

    frontendProcess.stdout.on('data', (data) => {
        console.log(`[React Frontend] ${data.toString().trim()}`);
    });

    frontendProcess.stderr.on('data', (data) => {
        console.error(`[React Frontend Error] ${data.toString().trim()}`);
    });

    console.log();
    console.log('========================================');
    console.log('  System Started Successfully!');
    console.log('========================================');
    console.log();
    console.log('ML Backend: http://localhost:5000');
    console.log('React App:  http://localhost:8080');
    console.log();
    console.log('Press Ctrl+C to stop both services');
    console.log();
}

// Fallback: start frontend after 10 seconds even if backend doesn't signal ready
setTimeout(() => {
    if (!backendReady) {
        console.log('[Warning] Backend may not be ready, starting frontend anyway...');
        startFrontend();
    }
}, 10000);
