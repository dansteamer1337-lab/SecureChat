"use strict";

var connection = new signalR.HubConnectionBuilder()
    .withUrl("/chatHub")  // Cookie отправляются автоматически
    .configureLogging(signalR.LogLevel.Information)
    .build();

// Получаем элементы DOM
const messagesList = document.getElementById("messagesList");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const userSpan = document.getElementById("userName");

// Получаем имя пользователя из скрытого элемента (рендерится сервером)
const currentUser = userSpan?.innerText || "User";

// Обработка входящих сообщений
connection.on("ReceiveMessage", (user, message, timestamp) => {
    const li = document.createElement("li");
    const time = new Date(timestamp).toLocaleTimeString();
    li.textContent = `[${time}] ${user}: ${message}`;
    messagesList.appendChild(li);
    messagesList.scrollTop = messagesList.scrollHeight;
});

connection.on("UserJoined", (username) => {
    const li = document.createElement("li");
    li.className = "system-message";
    li.textContent = `✨ ${username} присоединился к чату`;
    messagesList.appendChild(li);
});

connection.on("UserLeft", (username) => {
    const li = document.createElement("li");
    li.className = "system-message";
    li.textContent = `👋 ${username} покинул чат`;
    messagesList.appendChild(li);
});

// Запуск подключения
connection.start()
    .then(() => console.log("SignalR Connected"))
    .catch(err => console.error("SignalR Error:", err));

// Отправка сообщения
sendButton?.addEventListener("click", (event) => {
    const message = messageInput?.value;
    if (message && message.trim()) {
        connection.invoke("SendMessage", message)
            .catch(err => console.error("Send failed:", err));
        messageInput.value = "";
    }
    event.preventDefault();
});

// Enter для отправки
messageInput?.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        sendButton.click();
    }
});