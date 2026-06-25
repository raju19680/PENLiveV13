import fs from 'fs';
import path from 'path';

function findSyntaxErrors(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (file !== 'node_modules') {
        findSyntaxErrors(fullPath);
      }
    } else if (fullPath.endsWith('.js')) {
      try {
        const content = fs.readFileSync(fullPath, 'utf8');
        // Simple syntax check by parsing with new Function (not perfect for ES modules but catches basic syntax errors)
        // Better way: use esbuild or similar. We'll rely on our previous syntax_check.log
      } catch (e) {
        //
      }
    }
  }
}
