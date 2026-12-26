# 比べる物: 書く側をでたらめのまま凍らせ、読む側だけを育てる
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kotoba as k;k.train(2,14000,'/tmp/kotoba/z.npz',0,log=2000,freeze=True)
