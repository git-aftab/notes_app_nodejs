// import fs "file system" module from nodejs
const fs = require("fs");

// file where we will store the notes
const Notes = "notes.json";

// ===== HELPER FUNCTIONS =====

/**
 * Reads notes from the JSON file
 * Returns an array of notes, or empty array if file doesn't exist
 */

function readNotes() {
  try {
    // if files exists
    if (!fs.existsSync(Notes)) {
      // if not, return empty array
      return [];
    }
    // Read the file synchronously (blocking opertaion)
    // 'utf8' tells node to read it as text (not binary)
    const data = fs.readFileSync(Notes, "utf8");
    return JSON.parse(data); //parse the JSON string into js
  } catch (error) {
    console.error("Error reading notes:", error);
    return [];
  }
}

function writeNotes(notes) {
  try {
    // Convert js array to JSON String
    // null, 2 means: no replacer function, indent with 2 spaces (pretty print)
    const data = JSON.stringify(notes, null, 2);
    // write to file synchronously
    fs.writeFileSync(Notes, data, "utf8");
    console.log("Notes saved successfully!");
  } catch (error) {
    console.error("Error writing msg:", error);
  }
}

/**
 * Generates a unique ID based on timestamp
 * @returns {number} - Unique ID
 */

function generateId() {
  return Date.now();
}

function addNote(title, content) {
  // read existing notes
  const notes = readNotes();

  const newNote = {
    id: generateId(),
    title: title,
    content: content,
    createdAt: new Date().toISOString(), // ISO format: 2025-11-02T10:30:00.000Z
  };

  // add notes to new array
  notes.push(newNote);

  writeNotes(notes);

  console.log(`Note added with ID: ${newNote.id}`);
  console.log(`Title: ${newNote.title}`);
}

function viewNotes() {
  const notes = readNotes();

  if (notes.length === 0) {
    console.log("no notes found");
    return;
  }
  console.log("All Notes:");
  notes.forEach((note, index) => {
    console.log(`${index + 1}. [ID: ${note.id}]`);
    console.log(`   Title: ${note.title}`);
    console.log(`   content: ${note.content}`);
    console.log(`   content: ${new Date(note.createdAt).toLocaleString()}`);
    console.log(`   ` + "-".repeat(50));
  });

  console.log(`Total Notes: ${notes.length}`);
}

function deleteNotes(id) {
  const notes = readNotes();

  const noteId = Number(id);

  const index = notes.findIndex((note) => note.id === noteId);

  if (index === -1) {
    console.log(`note with ID ${noteId} not found`);
    return;
  }

  // Remove the note from array (1 means remove 1 item)
  const deleteNote = notes.splice(index, 1)[0];

  writeNotes(notes);
  console.log(`Deleted note: ${deleteNote.title}`);
}

// Display Help info
function showHelp() {
  console.log(`
📔 Notes App - Command Line Interface

Usage:
  node cli.js add "Title" "Content"    - Add a new note
  node cli.js view                     - View all notes
  node cli.js delete <id>              - Delete note by ID
  node cli.js help                     - Show this help

Examples:
  node cli.js add "Shopping" "Buy milk, eggs, bread"
  node cli.js view
  node cli.js delete 1699012345678
  `);
}

function main() {
  // process.argv is an array containing comman
  // [0] = node executable path
  // [1] = script file path (cli.js)
  // [2] = first argument (command)
  // [3+] = additional arguments

  const args = process.argv.slice(2); // Remove first 2 elements
  const command = args[0];

  switch (command) {
    case "add":
      if (!args[1] || !args[2]) {
        console.log('Usage: node cli.js add "TITLE" "CONTENT"');
        return;
      }
      addNote(args[1], args[2]);
      break;
    case 'view':
        viewNotes()
        break;
    case 'delete':
        if(!args[1]){
            console.log('Usage: node cli.js delete <id>')
            return;
        }
        deleteNotes(args[1])
        break;
    
    case 'help':
        default:
            showHelp()
            break;
  }
}

main()