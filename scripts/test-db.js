const { MongoClient } = require('mongodb');

const url = 'mongodb://127.0.0.1:27018/test?replicaSet=rs0';
const client = new MongoClient(url);

async function test() {
  try {
    await client.connect();
    console.log('Successfully connected to MongoDB replica set!');
    const db = client.db('test');
    const res = await db.command({ ping: 1 });
    console.log('Ping response:', res);
    
    const admin = client.db('admin');
    const status = await admin.command({ replSetGetStatus: 1 });
    console.log('Replica Set Name:', status.set);
    console.log('Members:', status.members.map(m => `${m.name}: ${m.stateStr}`));
  } catch (err) {
    console.error('Failed to connect to replica set:', err.message);
  } finally {
    await client.close();
  }
}

test();
