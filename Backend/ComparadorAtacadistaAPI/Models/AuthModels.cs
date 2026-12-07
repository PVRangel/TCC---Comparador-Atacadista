namespace ComparadorAtacadistaAPI.Models;

public sealed record RegisterRequest(string? Name, string? Email, string? Password);

public sealed record LoginRequest(string? Email, string? Password);

public sealed record UserDto(long Id, string Name, string Email);

public sealed record AuthResponse(string Token, DateTime ExpiresAt, UserDto User);

public sealed record FavoriteDto(long ProductId, string ProductName, string Brand, string ImageUrl, string Category, DateTime CreatedAt);
