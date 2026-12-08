import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth } from '../middleware/auth';
const router=Router();router.use(requireAuth);
router.get('/',async(req,res,next)=>{try{const r=await pool.query('SELECT id,title,content,pinned,created_at FROM notes WHERE user_id=$1 ORDER BY pinned DESC,created_at DESC',[req.session.userId]);res.json({notes:r.rows});}catch(e){next(e);}});
router.post('/',async(req,res,next)=>{try{const v=z.object({title:z.string().trim().min(1).max(180),content:z.string().max(10000).default('')}).parse(req.body);const r=await pool.query('INSERT INTO notes(user_id,title,content) VALUES($1,$2,$3) RETURNING *',[req.session.userId,v.title,v.content]);res.status(201).json({note:r.rows[0]});}catch(e){if(e instanceof z.ZodError)return res.status(400).json({message:e.issues[0].message});next(e);}});
router.delete('/:id',async(req,res,next)=>{try{const r=await pool.query('DELETE FROM notes WHERE id=$1 AND user_id=$2',[Number(req.params.id),req.session.userId]);if(!r.rowCount)return res.status(404).json({message:'Note not found'});res.json({success:true});}catch(e){next(e);}});
export default router;
