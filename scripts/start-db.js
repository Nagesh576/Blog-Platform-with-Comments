const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const DB_DIR = path.join(__dirname, '..', 'mongodb_data');
const PORT = 27018;
const REPLICA_SET_NAME = 'rs0';

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
  console.log(`Created MongoDB database directory: ${DB_DIR}`);
}

console.log('Starting MongoDB daemon on port', PORT, 'with replica set', REPLICA_SET_NAME);

// Spawn mongod process
const mongodArgs = [
  '--dbpath', DB_DIR,
  '--port', PORT.toString(),
  '--replSet', REPLICA_SET_NAME,
  '--bind_ip', '127.0.0.1'
];

const mongod = spawn('mongod', mongodArgs, {
  detached: false,
  stdio: 'inherit'
});

mongod.on('error', (err) => {
  console.error('Failed to start mongod:', err);
  process.exit(1);
});

// Wait for database to initialize then run replica set initiation
setTimeout(async () => {
  console.log('Attempting to initiate replica set rs0...');
  const url = `mongodb://127.0.0.1:${PORT}/?directConnection=true`;
  const client = new MongoClient(url);

  try {
    await client.connect();
    const adminDb = client.db('admin');
    
    // Check if replica set is already initiated
    let status;
    try {
      status = await adminDb.command({ replSetGetStatus: 1 });
      console.log('Replica set already initiated. Current member status:');
      console.log(status.members.map(m => `${m.name}: ${m.stateStr}`));
    } catch (e) {
      // If not initiated, do it
      console.log('Replica set not initiated. Running replSetInitiate...');
      const initResult = await adminDb.command({
        replSetInitiate: {
          _id: REPLICA_SET_NAME,
          members: [
            { _id: 0, host: `127.0.0.1:${PORT}` }
          ]
        }
      });
      console.log('Initiate Result:', initResult);
    }
  } catch (err) {
    console.error('Error initiating replica set:', err.message);
  } finally {
    await client.close();
  }
}, 4000);

// Keep the process alive and handle cleanup on exit
process.on('SIGINT', () => {
  console.log('Stopping mongod process...');
  mongod.kill();
  process.exit(0);
});
process.on('SIGTERM', () => {
  console.log('Stopping mongod process...');
  mongod.kill();
  process.exit(0);
});
