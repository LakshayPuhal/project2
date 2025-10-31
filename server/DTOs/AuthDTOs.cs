namespace DTOs;

public record RegisterDto(string Email, string Password);
public record LoginDto(string Email, string Password);
public record AuthResponse(string Token, UserDto User);

public record UserDto(int Id, string Email);