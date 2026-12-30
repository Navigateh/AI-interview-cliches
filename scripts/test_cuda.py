"""Run the three teaching kernels against torch on Windows with CUDA-enabled PyTorch."""
import ctypes as C
import json
from pathlib import Path
import torch
from ctypes import c_void_p as P, c_int as I, c_char_p as S, byref

torch.manual_seed(29)
torch.cuda.init()
torch.empty(1, device='cuda')  # Bind the primary context on this thread.
torch.backends.cuda.matmul.allow_tf32 = False
lib = Path(torch.__file__).parent / 'lib'
rtc = C.CDLL(str(next(lib.glob('nvrtc64_*.dll'))))
cu = C.WinDLL('nvcuda.dll')
src = (Path(__file__).resolve().parents[1]/'data/cuda.js').read_text(encoding='utf8')
kernels = json.loads(src.split('window.cudaExamples = ')[1].strip().removesuffix(';'))
def ok(rc):
    if rc: raise RuntimeError('CUDA status '+str(rc))
def compile_kernel(code, name):
    p = P()
    # Omit non-ASCII comments for older compilers.
    code = '\n'.join(line for line in code.splitlines() if not line.startswith('//'))
    ok(rtc.nvrtcCreateProgram(byref(p),code.encode(),b'example.cu',0,None,None))
    major,minor = torch.cuda.get_device_capability()
    opts = (S*1)(f'--gpu-architecture=compute_{major}{minor}'.encode())
    rc = rtc.nvrtcCompileProgram(p,1,opts)
    size = C.c_size_t()
    if rc:
        rtc.nvrtcGetProgramLogSize(p,byref(size))
        log = C.create_string_buffer(size.value)
        rtc.nvrtcGetProgramLog(p,log)
        raise RuntimeError(log.value)
    ok(rtc.nvrtcGetPTXSize(p,byref(size)))
    ptx = C.create_string_buffer(size.value)
    ok(rtc.nvrtcGetPTX(p,ptx))
    ok(rtc.nvrtcDestroyProgram(byref(p)))
    mod,fn = P(),P()
    ok(cu.cuModuleLoadData(byref(mod),ptx))
    ok(cu.cuModuleGetFunction(byref(fn),mod,name.encode()))
    def run(grid,block,*args):
        fields = [P(a.data_ptr()) if torch.is_tensor(a) else I(a) for a in args]
        pointers = (P*len(args))(*(C.addressof(a) for a in fields))
        stream = P(torch.cuda.current_stream().cuda_stream)
        ok(cu.cuLaunchKernel(fn,*grid,1,*block,1,0,stream,pointers,None))
        torch.cuda.synchronize()
    return run

def rand(*shape):return torch.randn(*shape,device='cuda')
reduce = compile_kernel(kernels['250'],'reduce_sum')
for n in [1,17,256,257,1000003]:
    a=rand(n)
    ref=a.double().sum()
    while True:
        g=min(1024,(a.numel()+255)//256)
        out=torch.empty(g,device='cuda')
        reduce((g,1),(256,1),a,out,a.numel())
        a=out
        if g==1:break
    torch.testing.assert_close(a[0].double(),ref,atol=.001,rtol=1e-5)
norm = compile_kernel(kernels['251'],'layer_norm')
for n in [1,13,256,513,4096]:
    x,w,b=rand(7,n),rand(n),rand(n)
    x[0].zero_()
    y=torch.empty_like(x)
    norm((7,1),(256,1),x,w,b,y,n)
    torch.testing.assert_close(y,torch.nn.functional.layer_norm(x,(n,),w,b),atol=2e-5,rtol=2e-5)
gemm = compile_kernel(kernels['757'],'gemm')
for m,n,k in [(1,1,1),(16,16,16),(7,33,13),(67,17,35),(128,128,128)]:
    x,w=rand(m,k),rand(k,n)
    y=torch.empty(m,n,device='cuda')
    gemm(((n+15)//16,(m+15)//16),(16,16),x,w,y,m,n,k)
    torch.testing.assert_close(y,x@w,atol=5e-5,rtol=1e-5)
print('15 GPU cases passed on',torch.cuda.get_device_name())
