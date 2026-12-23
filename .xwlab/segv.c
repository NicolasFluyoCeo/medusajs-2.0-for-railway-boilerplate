#define _GNU_SOURCE
#include <node_api.h>
#include <signal.h>
#include <ucontext.h>
#include <fcntl.h>
#include <unistd.h>
#include <stdint.h>
#include <stdlib.h>

static char logpath[256] = "/lab/segv.log";
static char numbuf[32];
static int puthex(char *b, int n, uint64_t v) {
  char tmp[16]; int k=0;
  if (v==0) { b[n++]='0'; return n; }
  while (v) { int d=v&15; tmp[k++]=(d<10)?('0'+d):('a'+d-10); v>>=4; }
  while (k) b[n++]=tmp[--k];
  return n;
}
static void segv_handler(int sig, siginfo_t *info, void *u) {
  ucontext_t *uc = (ucontext_t*)u;
  uint64_t rip = (uint64_t)uc->uc_mcontext.gregs[REG_RIP];
  uint64_t rbp = (uint64_t)uc->uc_mcontext.gregs[REG_RBP];
  uint64_t rdi = (uint64_t)uc->uc_mcontext.gregs[REG_RDI];
  uint64_t r8  = (uint64_t)uc->uc_mcontext.gregs[REG_R8];
  uint64_t rbx = (uint64_t)uc->uc_mcontext.gregs[REG_RBX];
  uint64_t r12 = (uint64_t)uc->uc_mcontext.gregs[REG_R12];
  uint64_t r13 = (uint64_t)uc->uc_mcontext.gregs[REG_R13];
  uint64_t rax = (uint64_t)uc->uc_mcontext.gregs[REG_RAX];
  uint64_t rsi = (uint64_t)uc->uc_mcontext.gregs[REG_RSI];
  uint64_t rdx = (uint64_t)uc->uc_mcontext.gregs[REG_RDX];
  uint64_t rcx = (uint64_t)uc->uc_mcontext.gregs[REG_RCX];
  uint64_t mask=0; if (rbx) mask = *(volatile uint32_t*)(rbx+0x68);
  uint64_t saved=0, ring=0, faultaddr=(uint64_t)(uintptr_t)info->si_addr;
  if (rbp) saved = *(volatile uint64_t*)(rbp+8);
  if (rbx) ring = *(volatile uint64_t*)(rbx+0x88);
  uint64_t q0=0,q1=0; if (rdi) { q0 = *(volatile uint64_t*)rdi; q1 = *(volatile uint64_t*)(rdi+8); }
  char buf[512]; int n=0;
  #define ADD(label, val) do { int l=__builtin_strlen(label); for(int i=0;i<l;i++) buf[n++]=label[i]; n=puthex(buf,n,(val)); buf[n++]=' '; } while(0)
  ADD("rip=",rip); ADD("rbp=",rbp); ADD("rdi=",rdi); ADD("r8=",r8); ADD("rbx=",rbx);
  ADD("r12=",r12); ADD("r13=",r13); ADD("saved=",saved); ADD("ring=",ring); ADD("fault=",faultaddr); ADD("q0=",q0); ADD("q1=",q1); ADD("rax=",rax); ADD("rsi=",rsi); ADD("rdx=",rdx); ADD("rcx=",rcx); ADD("mask=",mask);
  buf[n++]='\n';
  int fd = open(logpath, O_WRONLY|O_CREAT|O_APPEND, 0644); if (fd>=0) { write(fd, buf, n); close(fd); }
  _exit(139);
}
static napi_value Init(napi_env env, napi_value exports) {
  struct sigaction sa;
  for (unsigned i=0;i<sizeof(sa);i++) ((char*)&sa)[i]=0;
  sa.sa_sigaction = segv_handler;
  sa.sa_flags = SA_SIGINFO;
  sigemptyset(&sa.sa_mask);
  sigaction(SIGSEGV, &sa, 0);
  const char *p = getenv("SEGV_LOG");
  if (p) { int i=0; while (p[i] && i<255) { logpath[i]=p[i]; i++; } logpath[i]=0; }
  return exports;
}
NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)
