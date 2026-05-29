using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;

namespace SecureChat.Hubs;

[Authorize]  // Только авторизованные пользователи могут подключиться
public class ChatHub : Hub
{
    // Этот метод будет вызываться клиентами
    public async Task SendMessage(string message)
    {
        // Получаем имя пользователя из claims (НЕ Context.User.Identity.Name напрямую!)
        var username = Context.User?.FindFirst(ClaimTypes.Name)?.Value
                       ?? Context.User?.Identity?.Name
                       ?? "Anonymous";

        // Отправляем сообщение всем подключенным клиентам
        await Clients.All.SendAsync("ReceiveMessage", username, message, DateTime.UtcNow);
    }

    public override async Task OnConnectedAsync()
    {
        var username = Context.User?.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
        await Clients.All.SendAsync("UserJoined", username);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var username = Context.User?.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
        await Clients.All.SendAsync("UserLeft", username);
        await base.OnDisconnectedAsync(exception);
    }
}