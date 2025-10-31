using Models; // <- add this
using DTOs;
using Microsoft.AspNetCore.Http;
using System.Threading.Tasks;
public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterDto dto);
    Task<AuthResponse> LoginAsync(LoginDto dto);
    Task<User?> GetUserFromToken(HttpContext context);
}