import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool } from './db';
import authRouter from './routes/auth';
import taskRouter from './routes/tasks';
import noteRouter from './routes/notes';

const app = express();
const PgStore = connectPgSimple(session);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(session({
  store: new PgStore({ pool, tableName: 'user_sessions', createTableIfMissing: true }),
  secret: process.env.SESSION_SECRET || 'development-only-change-this-secret',
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.get('/api/health', (_req,res)=>res.json({success:true,message:'Her Study Space API is running'}));
app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/notes', noteRouter);
app.use((_req,res)=>res.status(404).json({message:'Route not found'}));
export default app;
