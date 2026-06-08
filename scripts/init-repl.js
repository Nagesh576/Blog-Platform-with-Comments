const { MongoClient } = require('mongodb');

async function run() {
  const url = 'mongodb://127.0.0.1:27017/?directConnection=true';
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });
  try {
    console.log('Connecting to MongoDB on', url);
    await client.connect();
    console.log('Connected! Checking replica set status...');
    const admin = client.db('admin');
    
    try {
      const status = await admin.command({ replSetGetStatus: 1 });
      console.log('Replica set status:', status.set, 'member states:');
      console.log(status.members.map(m => `${m.name}: ${m.stateStr}`));
    } catch (e) {
      console.log('Replica set not initiated. Error:', e.message);
      console.log('Initiating replica set...');
      const res = await admin.command({
        replSetInitiate: {
          _id: 'rs0',
          members: [
            { _id: 0, host: '127.0.0.1:27017' }
          ]
        }
      });
      console.log('Replica set initiation result:', res);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.close();
  }
}

run();
