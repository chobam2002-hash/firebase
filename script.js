import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import {
  getDatabase,
  onValue,
  push,
  ref,
  remove,
  update,
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCuSgays4Ne8dn5PVy22-d-EPAMmQ6khzM",
  authDomain: "todobackend-2ce96.firebaseapp.com",
  projectId: "todobackend-2ce96",
  storageBucket: "todobackend-2ce96.firebasestorage.app",
  messagingSenderId: "677919808572",
  appId: "1:677919808572:web:e228572cefa0edd6f13739",
  databaseURL: "https://todobackend-2ce96-default-rtdb.firebaseio.com/"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const todosRef = ref(db, "todos");

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const itemTemplate = document.querySelector("#todo-item-template");

/** @type {{ id: string; text: string }[]} */
let todos = [];

function renderTodos() {
  list.innerHTML = "";

  if (todos.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-message";
    empty.textContent = "아직 등록된 할 일이 없어요.";
    list.appendChild(empty);
    return;
  }

  todos.forEach((todo) => {
    const item = itemTemplate.content.firstElementChild.cloneNode(true);
    const textEl = item.querySelector(".todo-text");
    const editBtn = item.querySelector(".edit-btn");
    const deleteBtn = item.querySelector(".delete-btn");

    textEl.textContent = todo.text;

    editBtn.addEventListener("click", () => editTodo(todo.id));
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

    list.appendChild(item);
  });
}

async function addTodo(text) {
  try {
    await push(todosRef, { text });
    return true;
  } catch (error) {
    console.error("할 일 추가 실패:", error);
    alert(`할 일 저장 실패: ${error?.message ?? "알 수 없는 오류"}`);
    return false;
  }
}

async function editTodo(id) {
  const target = todos.find((todo) => todo.id === id);
  if (!target) {
    return;
  }

  const nextText = prompt("수정할 내용을 입력하세요.", target.text);
  if (nextText === null) {
    return;
  }

  const trimmed = nextText.trim();
  if (!trimmed) {
    alert("내용을 비워둘 수 없습니다.");
    return;
  }

  try {
    await update(ref(db, `todos/${id}`), { text: trimmed });
  } catch (error) {
    console.error("할 일 수정 실패:", error);
    alert("할 일 수정에 실패했습니다.");
  }
}

async function deleteTodo(id) {
  try {
    await remove(ref(db, `todos/${id}`));
  } catch (error) {
    console.error("할 일 삭제 실패:", error);
    alert("할 일 삭제에 실패했습니다.");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    return;
  }

  const saved = await addTodo(text);
  if (saved) {
    input.value = "";
    input.focus();
  }
});

onValue(
  todosRef,
  (snapshot) => {
    const data = snapshot.val();
    todos = data
      ? Object.entries(data).map(([id, value]) => ({
          id,
          text: value.text ?? "",
        }))
      : [];

    renderTodos();
  },
  (error) => {
    console.error("할 일 목록 불러오기 실패:", error);
    alert(`목록 로딩 실패: ${error?.message ?? "알 수 없는 오류"}`);
  }
);
