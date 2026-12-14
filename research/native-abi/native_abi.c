/* DBX-49 POSIX reference. Not a production ABI or Kova FFI test. */
#include <stdint.h>
#include <stddef.h>
#include <stdlib.h>
#include <assert.h>
#include <stdio.h>
#include <dlfcn.h>
struct dbx_v1 {
  uint32_t major, minor, size, features;
  int (*create)(void **out);
  int (*add)(void *instance,int32_t x,int32_t *out);
  void (*destroy)(void *instance);
};
typedef const struct dbx_v1 *(*entry_fn)(void);
#ifdef PLUGIN
static int create(void **out){*out=malloc(1);return *out?0:1;}
static int add(void *p,int32_t x,int32_t *out){if(!p||!out||x==INT32_MAX)return 1;*out=x+1;return 0;}
static void destroy(void *p){free(p);}
#ifndef BAD_MAJOR
#define BAD_MAJOR 1
#endif
#ifndef BAD_SIZE
#define BAD_SIZE sizeof(struct dbx_v1)
#endif
static const struct dbx_v1 api={BAD_MAJOR,0,BAD_SIZE,0,create,add,destroy};
#ifndef NO_ENTRY
const struct dbx_v1 *dbx_plugin_entry_v1(void){return &api;}
#else
const struct dbx_v1 *wrong_entry(void){return &api;}
#endif
#else
struct host { void *lib,*instance; const struct dbx_v1 *api; unsigned generation,refs; int enabled; };
static int load(struct host *h,const char *path){
  h->lib=dlopen(path,RTLD_NOW|RTLD_LOCAL);if(!h->lib)return 0;
  entry_fn entry=(entry_fn)dlsym(h->lib,"dbx_plugin_entry_v1");
  if(!entry)goto reject;
  h->api=entry();
  if(!h->api||h->api->major!=1||h->api->size<sizeof(struct dbx_v1)||!h->api->create||!h->api->add||!h->api->destroy)goto reject;
  if(h->api->create(&h->instance))goto reject;
  h->enabled=1;h->generation++;return 1;
reject: dlclose(h->lib);h->lib=NULL;h->api=NULL;return 0;
}
static int acquire(struct host *h,unsigned generation){if(!h->enabled||generation!=h->generation)return 0;h->refs++;return 1;}
static void release(struct host *h){assert(h->refs>0);h->refs--;}
/* No unload while any callback/instance lease is held. Actual concurrent drain is untested. */
static int close_plugin(struct host *h){h->enabled=0;if(h->refs)return 0;h->api->destroy(h->instance);h->instance=NULL;h->api=NULL;assert(dlclose(h->lib)==0);h->lib=NULL;return 1;}
int main(int argc,char **argv){
  assert(argc==5);struct host h={0};
  assert(!load(&h,argv[2]));assert(!load(&h,argv[3]));assert(!load(&h,argv[4]));
  assert(load(&h,argv[1]));unsigned old=h.generation;assert(acquire(&h,old));
  int32_t result=0;assert(h.api->add(h.instance,41,&result)==0&&result==42);
  assert(!close_plugin(&h));assert(!acquire(&h,old));release(&h);assert(close_plugin(&h));
  assert(load(&h,argv[1]));assert(!acquire(&h,old));assert(acquire(&h,h.generation));release(&h);assert(close_plugin(&h));
  puts("PASS dlopen/dlsym/call/destroy/dlclose, bad major/size/symbol, held lease, disable, stale generation");
}
#endif
