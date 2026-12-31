// 床のひも。はし(0番)だけを動かし、あとは力にまかせる。JS と同じ順で計算する(sqrt のほかは四則だけ)
#define N 80
#define STEPS_MAX 24000
static const double DT=5e-4;
typedef struct{double l,ks,kb,cb,mug,eps,cv;}P;
