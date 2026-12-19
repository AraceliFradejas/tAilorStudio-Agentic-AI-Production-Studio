import {spawn} from 'node:child_process';
import {access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root=new URL('../',import.meta.url);
const python=fileURLToPath(new URL('.runtime/venv/bin/python',root));
const comfy=fileURLToPath(new URL('.runtime/ComfyUI/',root));
try {await access(python);await access(new URL('.runtime/ComfyUI/main.py',root));}
catch {console.error('ComfyUI no está instalado en .runtime. Consulta docs/setup/LOCAL_IMAGES.md.');process.exit(1);}

const child=spawn(python,['main.py','--listen','127.0.0.1','--port','8188','--disable-all-custom-nodes','--offline','--fp32-vae','--use-pytorch-cross-attention'],{
  cwd:comfy,stdio:'inherit',env:{...process.env,PYTORCH_ENABLE_MPS_FALLBACK:'1',HF_HUB_OFFLINE:'1',TRANSFORMERS_OFFLINE:'1',HF_HOME:fileURLToPath(new URL('.runtime/hf-cache/',root))}
});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
child.on('error',()=>{console.error('No se pudo iniciar el motor local de imágenes.');process.exitCode=1;});
child.on('exit',code=>{process.exitCode=code || 0;});
