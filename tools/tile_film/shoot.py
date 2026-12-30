"""
拍展示页「实景」的推进镜头（assets/planet/tiles/<id>-walk.mp4 和第一帧 <id>-shot.webp）。地块改了就重拍。只能在 Mac 上跑（用系统自带的视频压缩）。
运行：python3 tools/tile_film/shoot.py [forest desert plains town island]
会打印网址，用浏览器逐个打开并保持在前台，拍完自动压成视频，全部拍完自己退出。机位在 shoot.html 的 PATH。拍完把 show-labels.js 里的 ?v= 加一
"""
import http.server,re,os,sys,subprocess,tempfile,threading
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));OUT=ROOT+'/assets/planet/tiles/'
N,RATE=216,1900000;todo=set(sys.argv[1:] or ['forest','desert','plains','town','island']);T=tempfile.mkdtemp()
subprocess.run(['clang','-fobjc-arc','-O2',HERE+'/pack.m','-o',T+'/pack']+[q for f in('Foundation','AVFoundation','CoreMedia','CoreVideo','ImageIO','CoreGraphics') for q in('-framework',f)],check=True)
def pack(i):
    subprocess.run([T+'/pack',T,i,OUT+i+'-walk.mp4',str(N),str(RATE)],check=True);Image.open(f'{T}/{i}-000.jpg').save(OUT+i+'-shot.webp',quality=82,method=6)
    todo.discard(i)
    if not todo: threading.Thread(target=srv.shutdown).start()
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def do_POST(s):
        m=re.fullmatch(r'/save/([a-z]+)-(\d{3})\.jpg',s.path)
        if m: open(f'{T}/{m[1]}-{m[2]}.jpg','wb').write(s.rfile.read(int(s.headers['Content-Length'])))
        s.send_response(200 if m else 404);s.send_header('Content-Length','0');s.end_headers()
        if m and int(m[2])==N-1: pack(m[1])
    def log_message(s,*a): pass
class Z(http.server.ThreadingHTTPServer): request_queue_size=128
srv=Z(('127.0.0.1',8799),H)
for i in sorted(todo): print(f'http://localhost:8799/tools/tile_film/shoot.html?b={i}',flush=True)
srv.serve_forever()
