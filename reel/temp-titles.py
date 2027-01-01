from pathlib import Path
s=Path('glass.jsx').read_text(encoding='utf-8-sig')
s=s[:s.index('import * as T')]+s[s.index('function Shot'):]
s=s[:s.index('const frame=')]+'''const frame=useCurrentFrame(),t=frame/20
 useLayoutEffect(()=>{window.readyFrame=frame},[frame])
 '''+s[s.index('const [words'):]
s=s[:s.index('return <div style={{background:')]+'''return <div>
 '''+s[s.index('<div style={{position:\'absolute\',top:989'):]
Path('titles.jsx').write_text(s.replace('120','100').replace('fps={24}','fps={20}').replace('top:989','top:953'),encoding='utf8')
s=Path('glass.mjs').read_text().replace('glass.jsx','titles.jsx').replace('.output/glass','.output/titles').replace('i<120','i<100').replace('.jpg\x60,quality:96','.png\x60,omitBackground:true')
Path('titles.mjs').write_text(s)
