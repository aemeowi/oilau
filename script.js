import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";

import {
  doc, setDoc, getDoc,
  updateDoc,
  collection, addDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";


/* ---------------- TASKS ---------------- */

const tasks = {
  A2: ["Which word means apple?"],
  B1: ["What does spicy food mean?"],
  B2: ["Complete: rich ___ vitamins"],
  C1: ["Synonym for cuisine?"]
};

/* ---------------- STATE ---------------- */

let currentRoom = null;
let currentUser = null;
let score = 0;
let isTeacher = false;

/* ---------------- AUTH ---------------- */

signupBtn.onclick = async () => {
  await createUserWithEmailAndPassword(auth, email.value, password.value);
};

loginBtn.onclick = async () => {
  await signInWithEmailAndPassword(auth, email.value, password.value);
};

onAuthStateChanged(auth, (user) => {
  if(user){
    currentUser = user;
    authSection.classList.add("hidden");
    roomSection.classList.remove("hidden");
    authStatus.innerText = "Logged in ✔";
  }
});

/* ---------------- ROOM ---------------- */

createRoomBtn.onclick = async () => {
  const code = "ROOM" + Math.floor(Math.random()*9999);
  roomCodeDisplay.innerText = code;

  currentRoom = code;
  isTeacher = true;

  await setDoc(doc(db,"rooms",code),{
    teacher: currentUser.uid,
    round: 1,
    started:false
  });

  teacherSection.classList.remove("hidden");
};

joinRoomBtn.onclick = async () => {
  currentRoom = roomCodeInput.value.trim();
  roomCodeDisplay.innerText = currentRoom;
};

enterLobbyBtn.onclick = async () => {
  roomSection.classList.add("hidden");
  lobbySection.classList.remove("hidden");

  // register player
  await setDoc(doc(db,"rooms",currentRoom,"players",currentUser.uid),{
    email: currentUser.email,
    team: teamSelect.value,
    level: levelSelect.value,
    score:0
  });

  listenLeaderboard();
  listenTeacher();
};

/* ---------------- START ROUND ---------------- */

startGameBtn.onclick = async () => {
  if(!isTeacher) return alert("Only teacher can start!");

  const level = levelSelect.value;
  const question = tasks[level][0];

  await updateDoc(doc(db,"rooms",currentRoom),{
    started:true,
    task: question
  });
};

/* ---------------- LISTEN TASK ---------------- */

onSnapshot(doc(db,"rooms", "dummy"),()=>{});

function listenLeaderboard(){
  onSnapshot(collection(db,"rooms",currentRoom,"players"),(snap)=>{
    leaderboard.innerHTML="";
    snap.forEach(p=>{
      const d=p.data();
      leaderboard.innerHTML += `<p>${d.email}: ${d.score} pts</p>`;
    });
  });

  onSnapshot(doc(db,"rooms",currentRoom),(snap)=>{
    const data=snap.data();
    if(data.started){
      taskText.innerText=data.task;
      showAnswerButton();
    }
  });
}

function showAnswerButton(){
  answers.innerHTML="";
  const btn=document.createElement("button");
  btn.className="btn gold";
  btn.innerText="Answer Correctly (+10)";
  btn.onclick=async ()=>{
    score+=10;
    scoreSpan.innerText=score;
    await updateDoc(doc(db,"rooms",currentRoom,"players",currentUser.uid),{
      score:score
    });
  };
  answers.appendChild(btn);
}

/* ---------------- TEACHER ANALYTICS ---------------- */

function listenTeacher(){
  if(!isTeacher) return;

  onSnapshot(collection(db,"rooms",currentRoom,"players"),(snap)=>{
    teacherPlayers.innerHTML="<h3>Players:</h3>";
    snap.forEach(p=>{
      const d=p.data();
      teacherPlayers.innerHTML += `<p>${d.email} | ${d.team} | ${d.score} pts</p>`;
    });
  });
}

/* ---------------- CHAT ---------------- */

sendChatBtn.onclick = async ()=>{
  if(chatInput.value.trim()==="") return;

  await addDoc(collection(db,"rooms",currentRoom,"chat"),{
    user: currentUser.email,
    text: chatInput.value
  });

  chatInput.value="";
};

onSnapshot(collection(db,"rooms",currentRoom,"chat"),(snap)=>{
  chatBox.innerHTML="";
  snap.forEach(m=>{
    const d=m.data();
    chatBox.innerHTML += `<p><b>${d.user}:</b> ${d.text}</p>`;
  });
});

