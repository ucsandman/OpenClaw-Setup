const { DatabaseSync: Database } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'memory.db');
const WORKSPACE = path.join(__dirname, '../..');
const MEMORY_GLOB = 'memory/**/*.md';

function rebuildDatabase() {
  // Remove old DB
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
  }
  
  const db = new Database(DB_PATH);
  
  // Create FTS5 virtual table
  db.exec(`
    CREATE VIRTUAL TABLE memories USING fts5(
      path,
      content,
      tokenize='porter'
    )
  `);
  
  // Find all memory files
  const files = fs.globSync(MEMORY_GLOB, { cwd: WORKSPACE });
  console.log(`Indexing ${files.length} memory files...`);
  
  const insert = db.prepare('INSERT INTO memories (path, content) VALUES (?, ?)');
  
  for (const file of files) {
    const content = fs.readFileSync(path.join(WORKSPACE, file), 'utf-8');
    insert.run(file, content);
  }
  
  db.close();
  console.log('Memory database rebuilt successfully!');
}

if (require.main === module) {
  rebuildDatabase();
}

module.exports = { rebuildDatabase };
