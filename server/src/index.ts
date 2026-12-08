import 'dotenv/config';
import app from './app';
import { initializeDatabase, pool } from './db';
const port=Number(process.env.PORT)||5000;
async function start(){
  try{
    await initializeDatabase();
    console.log('PostgreSQL connected and application tables are ready.');
    app.listen(port,()=>console.log(`Her Study Space API running on port ${port}`));
  }catch(error){console.error('Unable to start the API:',error);await pool.end();process.exit(1);}
}
start();
