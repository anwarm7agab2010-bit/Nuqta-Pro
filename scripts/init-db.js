require('dotenv').config();
const fs=require('fs'); const path=require('path'); const {Pool}=require('pg');
(async()=>{if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is required');const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.NODE_ENV==='production'?{rejectUnauthorized:false}:false});try{await pool.query(fs.readFileSync(path.join(__dirname,'..','schema.sql'),'utf8'));console.log('Nuqta Pro schema initialized');}finally{await pool.end();}})().catch(e=>{console.error(e);process.exit(1);});
