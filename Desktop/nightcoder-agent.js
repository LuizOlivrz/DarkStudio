const fs=require("node:fs/promises");
const path=require("node:path");
const {spawn}=require("node:child_process");
function registerNightCoderAgentIpc({ipcMain,isTrustedEvent,getWorkspaceRoot}){
  const trusted=e=>{if(!isTrustedEvent(e))throw Error("Origem não autorizada para as ferramentas do NightCoder.");};
  async function resolvePath(senderId,relative,missing=false){
    const root=getWorkspaceRoot(senderId);
    if(!root||typeof relative!=="string"||!relative.trim()||relative.length>2048)throw Error("Nenhum Workspace local está aberto ou o caminho é inválido.");
    const normalized=relative.replace(/[\\/]+/g,path.sep);
    if(path.isAbsolute(normalized)||normalized.split(path.sep).some(p=>p===".."))throw Error("O caminho precisa permanecer dentro do Workspace.");
    const target=path.resolve(root,normalized),realRoot=await fs.realpath(root);
    if(target!==realRoot&&!target.startsWith(realRoot+path.sep))throw Error("Acesso fora do Workspace bloqueado.");
    if(missing){
      try {
        const existing=await fs.realpath(target);
        if(existing!==realRoot&&!existing.startsWith(realRoot+path.sep))throw Error("Acesso fora do Workspace bloqueado.");
        if(!(await fs.stat(existing)).isFile())throw Error("O caminho não é um arquivo.");
        return existing;
      } catch(error) {
        if(error?.code!=="ENOENT")throw error;
      }
      const parent=await fs.realpath(path.dirname(target));
      if(parent!==realRoot&&!parent.startsWith(realRoot+path.sep))throw Error("Acesso fora do Workspace bloqueado.");
      return target;
    }
    const real=await fs.realpath(target);if(real!==realRoot&&!real.startsWith(realRoot+path.sep))throw Error("Acesso fora do Workspace bloqueado.");
    if(!(await fs.stat(real)).isFile())throw Error("O caminho não é um arquivo.");return real;
  }
  ipcMain.handle("darkstudio:agent:workspace-list",async e=>{
    trusted(e);const root=getWorkspaceRoot(e.sender.id);if(!root)return{ok:false,error:"no-workspace"};
    const files=[];let folders=0,truncated=false;const ignored=new Set([".git","node_modules",".next","dist","build","coverage",".DS_Store"]);
    async function walk(dir,rel="",depth=0){if(depth>20||files.length>=10000){truncated=true;return;}
      const children=await fs.readdir(dir,{withFileTypes:true});children.sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:"base"}));
      for(const child of children){if(child.isSymbolicLink()||ignored.has(child.name))continue;const p=path.posix.join(rel.replace(/\\/g,"/"),child.name);
        if(child.isDirectory()){folders++;files.push({path:p,name:child.name,type:"folder"});await walk(path.join(dir,child.name),p,depth+1);}
        else if(child.isFile()){const s=await fs.stat(path.join(dir,child.name));files.push({path:p,name:child.name,type:"file",size:s.size,modifiedAt:s.mtime.toISOString()});}
        if(files.length>=10000){truncated=true;break;}
      }}
    try{await walk(root);return{ok:true,files,total:files.length,fileCount:files.filter(x=>x.type==="file").length,folderCount:folders,truncated};}
    catch(err){return{ok:false,error:String(err?.message||err)};}
  });
  ipcMain.handle("darkstudio:agent:workspace-read",async(e,o={})=>{
    trusted(e);try{const p=await resolvePath(e.sender.id,o.path),s=await fs.stat(p);if(s.size>2000000)throw Error("Arquivo grande; solicite um intervalo de linhas.");
      const c=await fs.readFile(p,"utf8");if(c.includes("\0"))throw Error("Arquivo binário não pode ser lido como texto.");
      const lines=c.split(/\r?\n/),start=Math.max(1,Number.isInteger(o.startLine)?o.startLine:1),end=Math.min(lines.length,Number.isInteger(o.endLine)?o.endLine:lines.length);
      if(end<start)throw Error("Intervalo de linhas inválido.");
      return{ok:true,path:o.path,content:lines.slice(start-1,end).join("\n"),startLine:start,endLine:end,totalLines:lines.length,truncated:start>1||end<lines.length};
    }catch(err){return{ok:false,error:String(err?.message||err)};}
  });
  ipcMain.handle("darkstudio:agent:workspace-write",async(e,o={})=>{
    trusted(e);try{if(typeof o.content!=="string"||o.content.length>2000000)throw Error("Conteúdo inválido ou acima de 2 MB.");
      const p=await resolvePath(e.sender.id,o.path,true),exists=await fs.stat(p).then(s=>s.isFile()).catch(()=>false);
      await fs.writeFile(p,o.content,{encoding:"utf8",flag:exists?"w":"wx"});return{ok:true,action:exists?"updated":"created",path:o.path,size:Buffer.byteLength(o.content,"utf8")};
    }catch(err){return{ok:false,error:String(err?.message||err)};}
  });
  ipcMain.handle("darkstudio:agent:workspace-patch",async(e,o={})=>{
    trusted(e);try{if(typeof o.find!=="string"||!o.find||typeof o.replace!=="string")throw Error("Trecho inválido.");
      if(o.find.length>100000||o.replace.length>100000)throw Error("Trecho acima do limite permitido.");
      const p=await resolvePath(e.sender.id,o.path),c=await fs.readFile(p,"utf8"),at=c.indexOf(o.find);
      if(at<0)throw Error("Trecho original não encontrado; releia o arquivo.");
      if(c.indexOf(o.find,at+o.find.length)>=0)throw Error("Trecho duplicado. Envie um contexto mais específico.");
      await fs.writeFile(p,c.slice(0,at)+o.replace+c.slice(at+o.find.length),"utf8");
      return{ok:true,path:o.path,replacedCharacters:o.find.length,insertedCharacters:o.replace.length};
    }catch(err){return{ok:false,error:String(err?.message||err)};}
  });
  ipcMain.handle("darkstudio:agent:terminal-run",async(e,o={})=>{
    trusted(e);const root=getWorkspaceRoot(e.sender.id),command=typeof o.command==="string"?o.command.trim():"";
    if(!root)return{ok:false,error:"Abra uma pasta no Workspace antes de executar comandos."};
    if(!command||command.length>4000)return{ok:false,error:"Comando vazio ou acima de 4000 caracteres."};
    const shell=o.shell==="PowerShell"?"PowerShell":"CMD";let exe,args;
    if(process.platform==="win32"&&shell==="PowerShell"){exe=process.env.SystemRoot?path.join(process.env.SystemRoot,"System32","WindowsPowerShell","v1.0","powershell.exe"):"powershell.exe";args=["-NoLogo","-NoProfile","-NonInteractive","-Command",command];}
    else if(process.platform==="win32"){exe=process.env.ComSpec||"cmd.exe";args=["/D","/S","/C",command];}
    else{exe="/bin/sh";args=["-lc",command];}
    return new Promise(resolve=>{let stdout="",stderr="",done=false;const append=(s,c)=>(s+c.toString("utf8")).slice(-80000);
      const child=spawn(exe,args,{cwd:root,windowsHide:true,stdio:["ignore","pipe","pipe"],env:process.env});
      const finish=r=>{if(done)return;done=true;clearTimeout(timer);resolve({...r,stdout,stderr,cwd:root,shell});};
      child.stdout.on("data",c=>stdout=append(stdout,c));child.stderr.on("data",c=>stderr=append(stderr,c));
      child.on("error",err=>finish({ok:false,error:String(err?.message||err)}));child.on("close",(code,signal)=>finish({ok:code===0,code,signal}));
      const timer=setTimeout(()=>{child.kill();finish({ok:false,timeout:true,error:"Comando excedeu o limite de 30 segundos."});},30000);
    });
  });
}
module.exports={registerNightCoderAgentIpc};