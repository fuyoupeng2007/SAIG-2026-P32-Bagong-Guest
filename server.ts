import express from 'express'
import {desk32} from './apps/api/src/desk32.ts'
const app=express()
app.use(express.json({limit:'64kb'}))
app.use('/api/guest32',desk32())
app.use(express.static('apps/web/dist',{index:false}))
app.get('/',(_,r)=>r.redirect('/s/32'))
app.get(['/s/32','/s/32/desk'],(_,r)=>r.sendFile('apps/web/dist/index.html',{root:process.cwd()}))
app.listen(18332,'127.0.0.1')
