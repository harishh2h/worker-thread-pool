import Fastify, {FastifyInstance} from 'fastify'
import {WorkerPool} from './workerpool.js';

const _workerpool = new WorkerPool(4);


const fastify:FastifyInstance = Fastify({logger:false});


fastify.get('/ping',async () => {
    return {message : "pong"}
})

fastify.get('/block', async(req, res)=>{
    let count = 0;
    for(let i=0; i<5_000_000_000; i++) count++
    return { count : count};
})

fastify.get('/non-block',async (req,res) => {

    const result = await _workerpool.runTask({
        data : 5_000_000_000,
        message: 'Test'
    })
    return {result};
})

fastify.listen({port:3000}, (err) => {
    if(err) throw err;
    console.log('server running on localhost:3000')
})

