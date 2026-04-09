let peer = new Peer();
let myStream = null;
let conn = null;

const video = document.getElementById("video");
const messages = document.getElementById("messages");

// Show your ID
peer.on('open', id => {
  document.getElementById("myid").innerText = id;
});

// 🔴 Handle incoming call (VERY IMPORTANT - only once)
peer.on('call', call => {
  if (!myStream) {
    alert("Start camera or screen first!");
    return;
  }

  call.answer(myStream);

  call.on('stream', stream => {
    video.srcObject = stream;
  });
});

// 💬 Handle incoming chat
peer.on('connection', connection => {
  conn = connection;

  conn.on('data', data => {
    addMsg("Friend: " + data);
  });
});

// 📺 SCREEN SHARE
async function startScreen() {
  try {
    myStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    video.srcObject = myStream;
  } catch (err) {
    alert("Screen sharing not supported. Switching to camera.");
    startCamera();
  }
}

// 🎥 CAMERA SHARE
async function startCamera() {
  try {
    myStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });
    video.srcObject = myStream;
  } catch (err) {
    alert("Camera access denied!");
  }
}

// 🔗 CONNECT TO OTHER USER
function join() {
  const id = document.getElementById("joinid").value;

  if (!id) {
    alert("Enter ID!");
    return;
  }

  if (!myStream) {
    alert("First start camera or screen!");
    return;
  }

  // Call user
  const call = peer.call(id, myStream);

  call.on('stream', stream => {
    video.srcObject = stream;
  });

  // Chat connection
  conn = peer.connect(id);

  conn.on('open', () => {
    addMsg("Connected to friend!");
  });

  conn.on('data', data => {
    addMsg("Friend: " + data);
  });
}

// 💬 SEND MESSAGE
function sendMsg() {
  const input = document.getElementById("msg");
  const msg = input.value;

  if (conn && msg) {
    conn.send(msg);
    addMsg("You: " + msg);
    input.value = "";
  }
}

// 📝 ADD MESSAGE
function addMsg(text) {
  const div = document.createElement("div");
  div.innerText = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}