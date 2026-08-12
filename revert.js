const fs = require('fs');
let content = fs.readFileSync('src/data/haccpData.ts', 'utf8');

// The marker we added was `,\n  {\n  "id": 9,` which starts the new categories, 
// up to `\n\nexport const INITIAL_DOCUMENTS`.
const regex = /,\s*\{\s*"id":\s*9,[\s\S]*?(?=\n\nexport const INITIAL_DOCUMENTS)/;
content = content.replace(regex, '\n];');
fs.writeFileSync('src/data/haccpData.ts', content);
