// class 
// job queue
// threads array
// singleton

import { Worker } from "node:worker_threads";

type Job = {
    data: any;
    resolve: (value:any) => void;
    reject: (err: any) => void;
}

export class WorkerPool{
    private jobQueue : Job[] = [];
    private workers : Worker[] = [];
    private idleWorkers: Worker[] = [];

    // creating workers
    constructor(private poolSize:number){
        for (let i = 0; i < poolSize; i++) {
            let worker  = this.createWorker();
            this.workers.push(worker);
            this.idleWorkers.push(worker);
        }

        console.log(`created ${this.workers.length} workers !`)
    }

   private createWorker():Worker{
        const worker = new Worker(new URL('./worker.js', import.meta.url));

        worker.on('message', (result)=> {
            // job completed, resolve promise
            const job = (worker as any).currentJob;
            job?.resolve(result);

            // mark worker as free
            (worker as any).currentJob = null;
            this.idleWorkers.push(worker);
            console.log(`one worker is free now`)
            console.log(`Idle workers : ${this.idleWorkers.length}`)

            this.dispatch();
        })

        worker.on('error',(err)=>{
            const job = (worker as any).currentJob;
            job?.reject(err);
        });

        worker.on('exit', (exitCode) => {
            if (exitCode === 0) {
                return;
            }
            const job = (worker as any).currentJob;
            job?.reject(new Error(`Worker stopped with exit code ${exitCode}`));
            (worker as any).currentJob = null;
        });

        return worker;
    }

    runTask(data:any): Promise<any>{
        return new Promise((resolve,reject)=>{
            this.jobQueue.push({data,resolve,reject});
            console.log(`Job is added to queue !`)
            this.dispatch();
        })
    }

    private dispatch(){
        // assign jobs to free workers
        while(this.idleWorkers.length >0 && this.jobQueue.length > 0){
            const worker = this.idleWorkers.pop()!;
            console.log(` ${this.workers.length - this.idleWorkers.length} worker is busy`)
            const job = this.jobQueue.shift()!;

            (worker as any).currentJob = job;
            worker.postMessage(job.data);
        }
    }

}