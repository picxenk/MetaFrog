onmessage=async ({data})=>{
  try{
    const {run}=await import("./"+data.path)
    postMessage(run(data.source))
  }catch(error){postMessage({text:error.message})}
}
