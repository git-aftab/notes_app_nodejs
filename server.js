const http = require("http");
const url = require("url");
const fs = require("fs");
const { count, error } = require("console");

const PORT = 3000;
const Notes_File = "notes.json";

function readNotes() {
  try {
    if (!fs.existsSync(Notes_File)) {
      return [];
    }
    const data = fs.readFileSync(Notes_File, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.log("Error reading notes:", error);
    return [];
  }
}

function writeNotes(notes) {
  try {
    const data = JSON.stringify(notes, null, 2);
    fs.writeFileSync(Notes_File, data, "utf8");
    return true;
  } catch (error) {
    console.error("Error writing note:", error);
    return [];
  }
}

function generateId() {
  return Date.now();
}

// ===== HTTP RESPONSE HELPERS =====

/**
 * Sends a JSON response
 * @param {Object} res - HTTP response object
 * @param {number} statusCode - HTTP status code (200, 404, etc.)
 * @param {Object} data - Data to send as JSON
 */

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*", //Allow CORS (for Frontend access)
  });

  // Send JSON string and end response
  res.end(JSON.stringify(data, null, 2));
}

/**
 * Sends an HTML response
 * @param {Object} res - HTTP response object
 * @param {string} html - HTML content
 */

function sendHTML(res, html) {
  res.writeHead(200, { "Content-Type": "text/html" });
  res.end(html);
}

/**
 * Home page - Shows a simple UI
 */

function handleHome(req,res) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Notes App</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          max-width: 800px; 
          margin: 50px auto; 
          padding: 20px;
          background: #f5f5f5;
        }
        h1 { color: #333; }
        .endpoint { 
          background: white; 
          padding: 15px; 
          margin: 10px 0; 
          border-radius: 5px;
          border-left: 4px solid #4CAF50;
        }
        .method { 
          color: #4CAF50; 
          font-weight: bold; 
        }
        code { 
          background: #f4f4f4; 
          padding: 2px 6px; 
          border-radius: 3px;
        }
      </style>
    </head>
    <body>
      <h1>📔 Notes App API</h1>
      <p>Server is running! Use these endpoints:</p>
      
      <div class="endpoint">
        <div class="method">GET /view</div>
        <p>View all notes</p>
        <code>http://localhost:3000/view</code>
      </div>
      
      <div class="endpoint">
        <div class="method">GET /add</div>
        <p>Add a note (with query parameters)</p>
        <code>http://localhost:3000/add?title=MyNote&content=MyContent</code>
      </div>
      
      <div class="endpoint">
        <div class="method">GET /delete</div>
        <p>Delete a note by ID</p>
        <code>http://localhost:3000/delete?id=1234567890</code>
      </div>
      
      <p><a href="/view">Click here to view notes</a></p>
    </body>
    </html>
    `;

  sendHTML(res, html);
}

function handleView(req,res) {
  const notes = readNotes();

  sendJSON(res, 200, {
    success: true,
    count: notes.length,
    notes: notes,
  });
}

function handleAdd(req, res) {
  // parse the URL to extract query parameters
  // Example: /add?Hello&content=world
  const queryObject = url.parse(req.url, true).query;

  const title = queryObject.title;
  const content = queryObject.content;

  if (!title || !content) {
    sendJSON(res, 400, {
      success: false,
      error:
        "Missing title or content. use: /add?title=YourTitle&content=YourContent",
    });
    return;
  }

  const notes = readNotes();

  // create new note
  const newNote = {
    id: generateId(),
    title: title,
    content: content,
    createdAt: new Date().toISOString(),
  };
  notes.push(newNote);
  // save to file
  const saved = writeNotes(notes);

  if (saved) {
    sendJSON(res, 201, {
      success: true,
      message: "Note added successfully",
      note: newNote,
    });
  } else {
    sendJSON(res, 500, {
      success: false,
      error: "Failed to save note",
    });
  }
}

/**
 * Delete a note by ID
 * Expects query parameter: id
 */

function handleDelete(req, res) {
  // parse URL for Every parameter
  const queryObject = url.parse(req.url, true).query;
  const id = Number(queryObject.id);

  if (!id) {
    sendJSON(res, 400, {
      success: false,
      error: "Missing or invalid ID. Use: /delete?id=1234567890",
    });
    return;
  }

  const notes = readNotes();

  const index = notes.findIndex((note) => note.id === id);

  if (index === -1) {
    sendJSON(res, 404, {
      success: false,
      error: `Note with ID ${id} not found`,
    });
    return;
  }

  const deleteNote = notes.splice(index, 1)[0];
  const saved = writeNotes(notes);
  if (saved) {
    sendJSON(res, 200, {
      success: true,
      message: "Note deleted successfully",
      deletedNote: deleteNote,
    });
  } else {
    sendJSON(res, 500, {
      success: false,
      error: "Failed to delete note",
    });
  }
}

function handle404(req,res) {
  sendJSON(res, 404, {
    success: false,
    error: "Route not found. Available routes: /, /view, /add, /delete",
  });
}

const server = http.createServer((req, res) => {
  // ṛeq = request object (contains info about the incoming req)
  // res = response object

  // parse the url to get the pathName
  // example : http://localhost:3000/view?id=123
  // pathname will be the : /view

  const parseUrl = url.parse(req.url, true);
  const pathname = parseUrl.pathname;

  console.log(`${new Date().toLocaleTimeString()} - ${req.url}`);

  if (pathname === "/" || pathname === "/home") {
    handleHome(req,res);
  } else if (pathname === "/view") {
    handleView(req, res);
  } else if (pathname === "/add") {
    handleAdd(req, res);
  } else if (pathname === "/delete") {
    handleDelete(req, res);
  } else {
    handle404(req, res);
  }
});

server.listen(PORT, () => {
  console.log(`
    Notes App server is live
    URL: http://localhost:${PORT}
    press ctrl + c to stop the server
    `);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`PORT ${PORT} is already in use, use Diff port`);
  } else {
    console.log(`Server error:`, error.message);
  }
});
