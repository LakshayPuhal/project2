using DTOs;
// Services/AuthService.cs
using API.Data;
using DTOs;
using Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Models; // at the top of your AuthService.cs / IAuthService.cs


namespace API.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly string _secret;
    private readonly string _issuer;
    private readonly string _audience;

    public AuthService(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _secret   = config["JWT:Secret"]   ?? "super-secret-jwt-key-1234567890";
        _issuer   = config["JWT:Issuer"]   ?? "MiniProjectManager";
        _audience = config["JWT:Audience"] ?? "MiniProjectManager";
    }

    public async Task<AuthResponse> RegisterAsync(RegisterDto dto)
    {
        var existing = await _db.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
        if (existing != null) throw new InvalidOperationException("Email already taken.");

        var user = new User
        {
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = GenerateJwt(user);
        return new AuthResponse(token, new UserDto(user.Id, user.Email));
    }

    public async Task<AuthResponse> LoginAsync(LoginDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid credentials.");

        var token = GenerateJwt(user);
        return new AuthResponse(token, new UserDto(user.Id, user.Email));
    }
public async Task<User?> GetUserFromToken(HttpContext context)
{
    var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    if (string.IsNullOrEmpty(userIdClaim)) return null;

    var id = int.Parse(userIdClaim);
    return await _db.Users.FirstOrDefaultAsync(u => u.Id == id);
}


    private string GenerateJwt(User user)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email)
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _issuer,
            audience: _audience,
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}