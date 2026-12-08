import { Router } from 'express';
import argon2 from 'argon2';
import { z } from 'zod';
import { pool } from '../db';
const router = Router();
const credentials = z.object({ email: z.string().email().max(254), password: z.string().min(8).max(128) });
router.post('/register', async (req,res,next)=>{
  try {
    const input = credentials.extend({name:z.string().trim().min(1).max(80)}).parse(req.body);
    const email=input.email.toLowerCase();
    const hash=await argon2.hash(input.password);
    const result=await pool.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email',[input.name,email,hash]);
    req.session.userId=result.rows[0].id;
    res.status(201).json({user:result.rows[0]});
  } catch(e:any){ if(e.code==='23505') return res.status(409).json({message:'An account with this email already exists.'}); if(e instanceof z.ZodError)return res.status(400).json({message:e.issues[0].message}); next(e); }
});
router.post('/login',async(req,res,next)=>{
  try{
    const input=credentials.parse(req.body);
    const result=await pool.query('SELECT id,name,email,password_hash FROM users WHERE email=$1',[input.email.toLowerCase()]);
    const user=result.rows[0];
    if(!user || !(await argon2.verify(user.password_hash,input.password))) return res.status(401).json({message:'Email or password is incorrect.'});
    req.session.userId=user.id;
    res.json({user:{id:user.id,name:user.name,email:user.email}});
  }catch(e){if(e instanceof z.ZodError)return res.status(400).json({message:e.issues[0].message});next(e);}
});
router.get('/me',async(req,res,next)=>{
  try{if(!req.session.userId)return res.status(401).json({message:'Not signed in'});const r=await pool.query('SELECT id,name,email FROM users WHERE id=$1',[req.session.userId]);if(!r.rowCount)return res.status(401).json({message:'Account not found'});res.json({user:r.rows[0]});}catch(e){next(e);}
});
router.post('/logout',(req,res)=>req.session.destroy(()=>{res.clearCookie('connect.sid');res.json({success:true});}));
export default router;
