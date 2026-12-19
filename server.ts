import express from 'express'
import {desk32} from './apps/api/src/desk32.ts'
const app=express()
app.use(express.json({limit:'64kb'}))
import {randomUUID} from 'node:crypto'
const visitors = new Map<string,{desk:ReturnType<typeof desk32>,until:number}>()
app.get('/health',(_,res)=>res.json({ok:true}))
app.use('/api/guest32',(req,res,next)=>{
 const local=process.env.LOCAL_TEST==='1'
 const name=local?'visitor':'__Host-visitor'
 const origin=(local?'http://':'https://')+req.get('host')
 res.set('Cache-Control','no-store')
 if(req.get('x-desk')!=='32'||(req.method!=='GET' && req.get('origin')!==origin))return res.sendStatus(403)
 const now=Date.now()
 for(const [id,v] of visitors)if(v.until<=now)visitors.delete(id)
 const key=req.headers.cookie?.split(/; */).find(c=>c.startsWith(name+'='))?.slice(name.length+1)
 let user=visitors.get(key||'')
 if(!user){
  if(visitors.size>=200)return res.sendStatus(429)
  const id=randomUUID()
  user={desk:desk32(),until:now+3600000}
  visitors.set(id,user)
  res.cookie(name,id,{httpOnly:true,secure:!local,sameSite:'strict',path:'/',maxAge:3600000})
 }
 user.desk(req,res,next)
})
app.use(express.static('apps/web/dist',{index:false}))
app.get('/',(_,r)=>r.redirect('/s/32'))
app.get(['/s/32','/s/32/desk'],(_,r)=>r.sendFile('apps/web/dist/index.html',{root:process.cwd()}))
app.listen(Number(process.env.PORT||18332),process.env.LOCAL_TEST==='1'?'127.0.0.1':'0.0.0.0')
