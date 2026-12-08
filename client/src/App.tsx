import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Check, ChevronRight, CircleHelp, Clock3, Coffee, FileText, Flower2, Home, LogOut, Menu, Plus, ShieldCheck, Sparkles, Target, Trash2, X } from 'lucide-react';
import { request } from './api';

type User = { id: number; name: string; email: string };
type Task = { id: number; title: string; subject: string | null; due_date: string | null; completed: boolean };
type Note = { id: number; title: string; content: string; pinned: boolean; created_at: string };
type Page = 'home'|'study'|'focus'|'practice'|'notes'|'space';

const nav: {id:Page;label:string;icon:any}[] = [
  {id:'home',label:'My Day',icon:Home},{id:'study',label:'Study Corner',icon:BookOpen},
  {id:'focus',label:'FocusLock',icon:Clock3},{id:'practice',label:'Practice Zone',icon:Target},
  {id:'notes',label:'My Notes',icon:FileText},{id:'space',label:'My Space',icon:Flower2},
];
const questions = [
  {q:'Which part of the Indian Constitution deals with Fundamental Rights?',a:['Part I','Part II','Part III','Part IV'],correct:2,why:'Fundamental Rights are covered under Part III (Articles 12–35).'},
  {q:'The Battle of Plassey was fought in which year?',a:['1757','1764','1857','1773'],correct:0,why:'The Battle of Plassey took place in 1757.'},
  {q:'Which is the largest planet in our Solar System?',a:['Earth','Saturn','Jupiter','Neptune'],correct:2,why:'Jupiter is the largest planet in our Solar System.'},
];
function todayLabel(){return new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long'}).format(new Date());}

export default function App(){
  const [user,setUser]=useState<User|null>(null);
  const [page,setPage]=useState<Page>('home');
  const [tasks,setTasks]=useState<Task[]>([]);
  const [notes,setNotes]=useState<Note[]>([]);
  const [loading,setLoading]=useState(true);
  const [authMode,setAuthMode]=useState<'login'|'register'>('login');
  const [authName,setAuthName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [taskTitle,setTaskTitle]=useState('');
  const [taskSubject,setTaskSubject]=useState('');
  const [noteTitle,setNoteTitle]=useState('');
  const [noteContent,setNoteContent]=useState('');
  const [seconds,setSeconds]=useState(25*60);
  const [running,setRunning]=useState(false);
  const [question,setQuestion]=useState(0);
  const [answer,setAnswer]=useState<number|null>(null);
  const [mobileOpen,setMobileOpen]=useState(false);

  async function refresh(){
    const [t,n]=await Promise.all([request<{tasks:Task[]}>('/tasks'),request<{notes:Note[]}>('/notes')]);
    setTasks(t.tasks);setNotes(n.notes);
  }
  useEffect(()=>{request<{user:User}>('/auth/me').then(d=>{setUser(d.user);return refresh();}).catch(()=>{}).finally(()=>setLoading(false));},[]);
  useEffect(()=>{if(!running)return;const timer=window.setInterval(()=>setSeconds(s=>{if(s<=1){setRunning(false);return 0;}return s-1;}),1000);return()=>window.clearInterval(timer);},[running]);
  const done=tasks.filter(t=>t.completed).length;
  const progress=tasks.length?Math.round(done/tasks.length*100):0;
  const greeting=useMemo(()=>{const h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening';},[]);
  async function authenticate(e:React.FormEvent){
    e.preventDefault();setError('');
    try{const d=await request<{user:User}>(`/auth/${authMode}`,{method:'POST',body:JSON.stringify({name:authName,email,password})});setUser(d.user);await refresh();}
    catch(err){setError(err instanceof Error?err.message:'Unable to sign in');}
  }
  async function logout(){await request('/auth/logout',{method:'POST'});setUser(null);setTasks([]);setNotes([]);}
  async function addTask(e:React.FormEvent){e.preventDefault();if(!taskTitle.trim())return;await request('/tasks',{method:'POST',body:JSON.stringify({title:taskTitle,subject:taskSubject})});setTaskTitle('');setTaskSubject('');await refresh();}
  async function toggleTask(t:Task){await request(`/tasks/${t.id}`,{method:'PATCH',body:JSON.stringify({completed:!t.completed})});await refresh();}
  async function deleteTask(id:number){await request(`/tasks/${id}`,{method:'DELETE'});await refresh();}
  async function addNote(e:React.FormEvent){e.preventDefault();if(!noteTitle.trim())return;await request('/notes',{method:'POST',body:JSON.stringify({title:noteTitle,content:noteContent})});setNoteTitle('');setNoteContent('');await refresh();}
  async function deleteNote(id:number){await request(`/notes/${id}`,{method:'DELETE'});await refresh();}
  const fmt=(s:number)=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  if(loading)return <div className="loading">Preparing your study space…</div>;
  if(!user)return <main className="auth-screen"><div className="auth-card"><div className="brand-mark"><Flower2 size={25}/></div><p className="eyebrow">A LITTLE SPACE FOR BIG DREAMS</p><h1>Her Study Space</h1><p className="muted">A calm corner to learn, grow and get one step closer every day.</p>
    <form onSubmit={authenticate} className="auth-form">{authMode==='register'&&<label>Your name<input value={authName} onChange={e=>setAuthName(e.target.value)} required placeholder="Your name"/></label>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} placeholder="At least 8 characters"/></label>{error&&<p className="error">{error}</p>}<button className="primary full">{authMode==='login'?'Welcome back':'Create my space'}</button></form>
    <p className="switch-auth">{authMode==='login'?'New to your space?':'Already have an account?'} <button className="link" onClick={()=>{setAuthMode(authMode==='login'?'register':'login');setError('');}}>{authMode==='login'?'Create an account':'Sign in'}</button></p></div></main>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}><div className="brand"><div className="brand-mark"><Flower2 size={22}/></div><div><strong>Her Study Space</strong><small>your personal corner</small></div><button className="icon-btn close-menu" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <p className="nav-caption">YOUR SPACE</p><nav>{nav.map(item=><button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>{setPage(item.id);setMobileOpen(false);}}><item.icon size={18}/>{item.label}{page===item.id&&<span className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="quote-mini">“Small steps every day add up to big change.”</div><div className="profile"><div className="avatar">{user.name.charAt(0).toUpperCase()}</div><div className="profile-info"><b>{user.name}</b><small>One day at a time</small></div><button className="icon-btn" onClick={logout} title="Sign out"><LogOut size={17}/></button></div></div>
    </aside>
    <main className="main"><header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><span className="date">{todayLabel()}</span><span className="top-note"><Sparkles size={15}/> Make today count</span></header>
      {page==='home'&&<section className="page"><div className="hero"><div><p className="eyebrow">{todayLabel().toUpperCase()}</p><h1>{greeting}, {user.name.split(' ')[0]} <span className="wave">✦</span></h1><p className="muted">You don't have to do it all today. Just begin.</p></div><div className="hero-flower">✿</div></div>
        <div className="home-grid"><div className="panel tasks-panel"><div className="panel-head"><div><p className="eyebrow">YOUR PLAN</p><h2>Today's little goals</h2></div><span className="soft-pill">{done}/{tasks.length} done</span></div>
          <div className="progress-track"><div style={{width:`${progress}%`}}/></div><p className="progress-label">{progress}% of today's tasks complete</p>
          <form className="add-task" onSubmit={addTask}><input value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} placeholder="Add a study goal…" required/><input className="subject-input" value={taskSubject} onChange={e=>setTaskSubject(e.target.value)} placeholder="Subject (optional)"/><button className="primary small"><Plus size={16}/> Add</button></form>
          <div className="task-list">{tasks.length===0?<div className="empty"><CalendarDays size={25}/><p>Your list is a blank page. Add one small goal to begin.</p></div>:tasks.map(t=><div className={`task-row ${t.completed?'completed':''}`} key={t.id}><button className="check" onClick={()=>toggleTask(t)}>{t.completed&&<Check size={14}/>}</button><div className="task-text"><b>{t.title}</b>{t.subject&&<small>{t.subject}</small>}</div><button className="icon-btn subtle" onClick={()=>deleteTask(t.id)}><Trash2 size={15}/></button></div>)}</div>
        </div><div className="side-stack"><div className="panel gentle-card"><div className="icon-bubble"><Coffee/></div><p className="eyebrow">A GENTLE REMINDER</p><h2>Rest is part of the plan.</h2><p className="muted">Take a breath, drink some water, and return when you're ready.</p></div><div className="panel quick-focus"><div className="quick-icon"><Clock3/></div><div><b>Need a little focus?</b><p className="muted">Try a 25-minute session.</p></div><button className="round-arrow" onClick={()=>setPage('focus')}><ChevronRight/></button></div></div></div>
      </section>}
      {page==='study'&&<section className="page"><div className="page-intro"><p className="eyebrow">GATHER YOUR MATERIALS</p><h1>Study Corner</h1><p className="muted">Everything you need, in one peaceful place.</p></div><div className="resource-grid">{[{icon:BookOpen,title:'NCERT & textbooks',desc:'Build strong foundations with your core reading.',tag:'FOUNDATION'},{icon:FileText,title:'Previous year papers',desc:'Understand patterns and practise with past papers.',tag:'PRACTICE'},{icon:ShieldCheck,title:'Mock tests',desc:'Create exam-like conditions and review your attempts.',tag:'ASSESSMENT'},{icon:Sparkles,title:'Current affairs',desc:'Keep a steady daily habit of reading the news.',tag:'DAILY HABIT'}].map((r,i)=><article className="resource-card" key={r.title}><div className="resource-icon"><r.icon/></div><span className="eyebrow">{r.tag}</span><h2>{r.title}</h2><p className="muted">{r.desc}</p><a href={['https://ncert.nic.in/textbook.php','https://www.upsc.gov.in/examinations/previous-question-papers','https://www.ssc.gov.in/','https://pib.gov.in/'][i]} target="_blank" rel="noreferrer">Open resource <ChevronRight size={15}/></a></article>)}</div><div className="note-banner"><Sparkles/><p><b>A small suggestion:</b> Pick one source for each subject and revisit it consistently instead of collecting too many resources.</p></div></section>}
      {page==='focus'&&<section className="page focus-page"><div className="page-intro"><p className="eyebrow">ONE THING AT A TIME</p><h1>FocusLock</h1><p className="muted">A little quiet time, just for you.</p></div><div className="timer-card"><div className="timer-orbit"><div className="timer-inner"><span>{fmt(seconds)}</span><small>{running?'FOCUSING':'READY WHEN YOU ARE'}</small></div></div><p className="muted">Choose a gentle rhythm. You can pause whenever you need.</p><div className="timer-presets">{[15,25,45,60].map(m=><button className={seconds===m*60?'selected':''} onClick={()=>{setRunning(false);setSeconds(m*60);}}>{m} min</button>)}</div><div className="timer-actions"><button className="primary" onClick={()=>{if(seconds===0)setSeconds(25*60);setRunning(!running);}}>{running?'Pause session':seconds===0?'Start again':'Start focusing'}</button><button className="secondary" onClick={()=>{setRunning(false);setSeconds(25*60);}}>Reset</button></div><p className="timer-foot"><ShieldCheck size={15}/> FocusLock is a supportive timer, not a device-level lock.</p></div></section>}
      {page==='practice'&&<section className="page"><div className="page-intro"><p className="eyebrow">LEARN BY DOING</p><h1>Practice Zone</h1><p className="muted">A few questions to warm up your thinking.</p></div><div className="quiz-card"><div className="quiz-meta"><span className="soft-pill">GENERAL STUDIES</span><span>QUESTION {question+1} OF {questions.length}</span></div><div className="quiz-progress"><div style={{width:`${(question+1)/questions.length*100}%`}}/></div><h2>{questions[question].q}</h2><div className="answers">{questions[question].a.map((a,i)=><button key={a} disabled={answer!==null} className={`answer ${answer===i?'chosen':''} ${answer!==null&&i===questions[question].correct?'right':''}`} onClick={()=>setAnswer(i)}><span>{String.fromCharCode(65+i)}</span>{a}</button>)}</div>{answer!==null&&<div className="explanation"><b>{answer===questions[question].correct?'Nicely done!':'Keep learning — you’re getting there.'}</b><p>{questions[question].why}</p></div>}<div className="quiz-footer"><button className="secondary" onClick={()=>{setQuestion((question+1)%questions.length);setAnswer(null);}}>{question===questions.length-1?'Start again':'Next question'} <ChevronRight size={16}/></button></div></div></section>}
      {page==='notes'&&<section className="page"><div className="page-intro"><p className="eyebrow">THINK IT THROUGH</p><h1>My Notes</h1><p className="muted">Keep the ideas, reminders and lessons you want to return to.</p></div><div className="notes-layout"><form className="panel note-editor" onSubmit={addNote}><h2>A fresh page</h2><input value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="Give this note a title…" required/><textarea value={noteContent} onChange={e=>setNoteContent(e.target.value)} placeholder="Write something worth remembering…" rows={7}/><button className="primary"><Plus size={16}/> Save note</button></form><div className="notes-list">{notes.length===0?<div className="panel empty"><FileText/><p>Your notes will find a home here.</p></div>:notes.map(n=><article className="panel saved-note" key={n.id}><div className="saved-note-head"><span className="eyebrow">NOTE</span><button className="icon-btn" onClick={()=>deleteNote(n.id)}><Trash2 size={15}/></button></div><h3>{n.title}</h3><p>{n.content}</p><small>{new Date(n.created_at).toLocaleDateString()}</small></article>)}</div></div></section>}
      {page==='space'&&<section className="page personal-page"><div className="letter-card"><div className="letter-flower">✿</div><p className="eyebrow">A LITTLE NOTE FOR YOU</p><h1>This space is yours.</h1><p className="letter-copy">Dear you,<br/><br/>I made this little corner to remind you that your dreams deserve time, patience and kindness. There will be days when everything feels easy, and days when even beginning feels difficult. Both are okay.<br/><br/>Keep showing up for yourself. Every page you read, every question you attempt, every small effort matters. You are capable of more than you know, and you never have to figure it all out in one day.<br/><br/>I'm always cheering for you.<br/><br/>With love,<br/><b>Your brother</b></p><div className="letter-bottom"><Sparkles/> Made with love, just for you</div></div></section>}
      <footer className="footer">Made with care <span>✿</span> One day at a time</footer>
    </main>
  </div>;
}
