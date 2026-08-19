using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SMS.Application.DTOs.Auth;
using SMS.Application.Interfaces.Repositories;
using SMS.Application.Interfaces.Services;
using SMS.Domain.Entities;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace SMS.Application.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IConfiguration _configuration;

    public AuthService(
        IUserRepository userRepository,
        IConfiguration configuration)
    {
        _userRepository = userRepository;
        _configuration = configuration;
    }

    // REGISTER
    public async Task<bool> RegisterAsync(RegisterDto dto)
    {
        // Check whether username already exists
        var existingUser = await _userRepository
            .GetByUsernameAsync(dto.Username);

        if (existingUser != null)
        {
            return false;
        }

        // Create new user
        var user = new User
        {
            Username = dto.Username,
            Password = dto.Password,
            Role =  "Student"
        };

        // Save user to database
        await _userRepository.AddAsync(user);

        return true;
    }

    // LOGIN
    public async Task<string?> LoginAsync(LoginDto dto)
    {
        // Find user by username and password
        var user = await _userRepository
            .GetByUsernameAndPasswordAsync(
                dto.Username,
                dto.Password);

        // User not found
        if (user == null)
        {
            return null;
        }

        // Create claims
        var claims = new[]
        {
            new Claim(
                ClaimTypes.Name,
                user.Username),

            new Claim(
                ClaimTypes.NameIdentifier,
                user.Id.ToString()),
             new Claim(
        ClaimTypes.Role,
        user.Role)
        };

        // Get JWT key from appsettings.json
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(
                _configuration["Jwt:Key"]!));

        // Create signing credentials
        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256);

        // Create JWT token
        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: credentials);

        // Convert token to string
        return new JwtSecurityTokenHandler()
            .WriteToken(token);
    }
}