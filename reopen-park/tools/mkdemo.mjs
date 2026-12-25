import fs from'fs';import{demo}from'./demo.js';const s=demo(6,18.6);s.name='湖滨乐园';s.star=4;fs.writeFileSync('dist/assets/demo.json',s.save());console.log(s.rides.length,s.shops.length,s.count())
