import { parentPort } from "node:worker_threads";


if(!parentPort){
  throw new Error("worker must have a parent port")
}


parentPort.on("message",(data)=>{
  try {
    const result = performHeavyTask(data.data);

    parentPort?.postMessage(result)
    
  } catch (err) {
    parentPort?.postMessage({ error: (err as Error).message });
  }
})

const performHeavyTask = (iterations:number) : number =>{
    let count = 0;
    for (let i = 0; i < iterations; i++) {
        count++;
      }
    return count;
}
