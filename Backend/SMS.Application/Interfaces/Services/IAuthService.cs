using SMS.Application.DTOs.Auth;

namespace SMS.Application.Interfaces.Services;

public interface IAuthService
{
    Task<string?> LoginAsync(LoginDto dto);

    Task<bool> RegisterAsync(RegisterDto dto);
}