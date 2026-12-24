import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
const dir = process.argv[2], out = process.argv[3];
const files = fs.readdirSync(dir).filter(f=>f.endsWith('-sm.webp')).sort();
const W=300,H=220,cols=6, rows=Math.ceil(files.length/cols);
const comps=[];
for (const [i,f] of files.entries()){
  const img = await sharp(path.join(dir,f)).resize(W,H-24,{fit:'contain',background:'#333'}).png().toBuffer();
  const x=(i%cols)*W, y=Math.floor(i/cols)*H;
  comps.push({input:img,left:x,top:y});
  const svg=`<svg width="${W}" height="24"><rect width="100%" height="100%" fill="#000"/><text x="6" y="17" font-size="15" fill="#fff" font-family="Arial">${f.replace('-sm.webp','')}</text></svg>`;
  comps.push({input:Buffer.from(svg),left:x,top:y+H-24});
}
await sharp({create:{width:W*cols,height:H*rows,channels:3,background:'#111'}}).composite(comps).jpeg({quality:80}).toFile(out);
